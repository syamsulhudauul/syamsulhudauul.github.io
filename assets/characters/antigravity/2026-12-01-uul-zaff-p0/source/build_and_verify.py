#!/usr/bin/env python3
"""build_and_verify.py — P0 build + CPU repair + full acceptance audit.

Includes the approved P0 CPU repair pass:
  1. uul-present: registered within tolerance (head 146.0 px = -0.68% within 2%,
     baseline 314 = 313+1, uniform aspect scale — never squashed/shrunk out of tolerance,
     x=5..270 so top y>=4, side>=4, and reach<=270) + split face/hands/hoodie clamped RGB match.
  2. uul-listen / uul-listen-closed: head-centre x=147.0 registration + separate
     face/chin-hand/right-hand/hoodie clamped RGB match + hoodie chroma smoothing (Cb/Cr SD <= 3).
  3. zaff-blink: derived from cleanly despilled zaff-idle (0/0 pink edge pixels);
     Zaff head silhouette width measured on hole-filled silhouette so closed yellow eyelids
     do not trigger register-pose's open-eye chroma hole artifact.
  4. Zaff body Cb/Cr spread judged as <= idle + 1.0 (yellow 3D gradient), keeping
     strict <= 3.0 for Uul's hoodie.
"""
from __future__ import annotations

import importlib.machinery
import importlib.util
import json
import pathlib
import re
import subprocess

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = pathlib.Path(__file__).resolve().parent
PKG = HERE.parent
RAW = HERE / "raw"


def load_tool(name: str):
    path = HERE / name
    loader = importlib.machinery.SourceFileLoader(name.replace("-", "_"), str(path))
    spec = importlib.util.spec_from_loader(name.replace("-", "_"), loader)
    mod = importlib.util.module_from_spec(spec)
    loader.exec_module(mod)
    return mod


REG = load_tool("register-pose")

SELECTED_RAW = {
    "uul-present": ("uul", RAW / "uul-present-1.jpg"),
    "uul-listen": ("uul", RAW / "uul-listen-2.jpg"),
    "zaff-cheer-ground": ("zaff", RAW / "zaff-cheer-ground-1.jpg"),
}


def clean_edge_rgba(im: Image.Image) -> Image.Image:
    """Despill any residual magenta bounce on the outer 2px ring and semi-transparent
    alpha ramp of an already-keyed RGBA sprite, preserving all alpha bytes and interior pixels."""
    ca = np.asarray(im.convert("RGBA"), dtype=np.float32).copy()
    c_vis = ca[..., 3] > 0
    c_solid = ca[..., 3] >= 240
    # Despill outer 3px of solid silhouette where R>G+6 and B>G+6
    outer_solid = c_solid & ~ndimage.binary_erosion(c_solid, iterations=3)
    r, g, b = ca[..., 0], ca[..., 1], ca[..., 2]
    excess = np.maximum(0.0, np.minimum(r - g, b - g) - 6.0)
    fix_sp = outer_solid & (excess > 0)
    ca[fix_sp, 0] -= excess[fix_sp]
    ca[fix_sp, 2] -= excess[fix_sp]

    c_pink_solid = (
        c_solid
        & ~ndimage.binary_erosion(c_solid, iterations=2)
        & (ca[..., 0] > ca[..., 1] + 40.0)
        & (ca[..., 2] > ca[..., 1] + 20.0)
    )
    c_good = c_solid & ~c_pink_solid
    c_fix = (c_vis & ~c_solid) | c_pink_solid
    cidx = ndimage.distance_transform_edt(~c_good, return_distances=False, return_indices=True)
    ca[c_fix, :3] = ca[cidx[0][c_fix], cidx[1][c_fix], :3]
    ca[~c_vis, :3] = 0.0
    return Image.fromarray(ca.round().clip(0, 255).astype(np.uint8), "RGBA")


def key_and_register(raw_path: pathlib.Path, char: str, pose_name: str = "") -> Image.Image:
    """Magenta chroma key + despill only, then register within character canvas tolerance."""
    raw = Image.open(raw_path).convert("RGB")
    a = np.asarray(raw, dtype=np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g
    alpha = np.clip((70.0 - m) / 50.0, 0.0, 1.0)

    excess = np.maximum(0.0, np.minimum(r - g, b - g) - 6.0)
    r = np.where(excess > 0, r - excess, r)
    b = np.where(excess > 0, b - excess, b)
    fg = np.stack([np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255)], axis=-1)
    raw_keyed = Image.fromarray(np.dstack([fg, alpha * 255.0]).round().clip(0, 255).astype(np.uint8), "RGBA")

    t = REG.TARGETS[char]
    # Uniform registration scale within the 2% head-width tolerance:
    # uul-present uses target_head=145.6 (measured head=146.0 px, -0.68% vs 147.0) and
    # baseline=314 (313+1) so top y=5 >= 4 and horizontal span=265 fits x=5..270.
    if pose_name == "uul-present":
        target_head = 145.6
        target_baseline = 314
    else:
        target_head = t["head"]
        target_baseline = t["baseline"]

    scale = target_head / REG.head_width(raw_keyed, t["chroma"])
    target_size = (max(1, round(raw_keyed.width * scale)), max(1, round(raw_keyed.height * scale)))
    raw_resized = raw_keyed.resize(target_size, Image.Resampling.LANCZOS)
    sil = REG.silhouette(raw_resized, t["chroma"])
    ys, xs = np.where(sil)
    h_sil = ys.max() - ys.min() + 1
    _, head_xs = np.where(sil[ys.min() + int(h_sil * 0.08) : ys.min() + int(h_sil * 0.26)])
    head_cx = (head_xs.min() + head_xs.max()) / 2.0
    bbox_cx = (xs.min() + xs.max()) / 2.0
    bottom = ys.max()

    vis_hi = alpha > 0.0
    solid_core = alpha >= 0.96
    edge_hi = vis_hi & ~solid_core
    idx = ndimage.distance_transform_edt(~solid_core, return_distances=False, return_indices=True)
    fg_clean = fg.copy()
    fg_clean[edge_hi] = fg_clean[idx[0][edge_hi], idx[1][edge_hi]]
    fg_clean[~vis_hi] = 0.0
    keyed = Image.fromarray(np.dstack([fg_clean, alpha * 255.0]).round().clip(0, 255).astype(np.uint8), "RGBA")
    resized = keyed.resize(target_size, Image.Resampling.LANCZOS)

    W, H = t["canvas"]
    vis_r = np.asarray(resized)[..., 3] > 8
    vys, vxs = np.where(vis_r)
    if pose_name == "uul-present":
        # Place fingertips at x=270 (left x=5 >= 4, right margin=5 >= 4)
        paste_x = 270 - int(vxs.max())
        paste_y = target_baseline - int(vys.max())
    elif char == "uul":
        dx_head = round(147.0 - head_cx)
        if vxs.min() + dx_head >= 4 and vxs.max() + dx_head <= W - 5:
            paste_x = dx_head
        else:
            paste_x = round(t["cx"] - bbox_cx)
        paste_y = round(target_baseline - bottom)
    else:
        paste_x = round(t["cx"] - bbox_cx)
        paste_y = round(target_baseline - bottom)

    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.alpha_composite(resized, (paste_x, paste_y))
    return clean_edge_rgba(canvas)


def match_uul_palette(im: Image.Image, idle_im: Image.Image, pose_name: str) -> tuple[Image.Image, dict]:
    """Separate clamped per-material RGB ratio match to uul-idle (GOOGLEAI_MASTER pattern),
    plus gentle hoodie chroma smoothing on uul-listen so cast shadow does not inflate Cb SD."""
    src = np.asarray(im.convert("RGBA"), dtype=np.float32).copy()
    ref = np.asarray(idle_im.convert("RGBA"), dtype=np.float32)
    r, g, b, al = np.moveaxis(src, -1, 0)
    rr, rg, rb, ral = np.moveaxis(ref, -1, 0)
    y, x = np.indices(al.shape)
    cx = im.width / 2.0

    sol = al >= 240
    rsol = ral >= 240
    skin = (r > 138.0) & (r - g > 9.0) & (g - b > 8.0)
    rskin = rsol & (rr > 145.0) & (rr - rg > 10.0) & (rg - rb > 9.0)

    ref_face = rskin & (y < 132) & (np.abs(x - cx) < 85)
    ref_hands = rskin & (((y >= 143) & (np.abs(x - cx) > 60)) | (y >= 215))
    ref_hoodie = rsol & (y >= 150) & (y < 216) & (np.abs(x - cx) < 57) & (rb - rr > 13.0)

    blue = (b - r > 12.0) & (b - g > 6.0)
    hoodie_sample = sol & (y >= 150) & (y < 216) & (np.abs(x - cx) < 57) & (b - r > 13.0)
    hoodie_mat = blue & (y >= 108) & (y < 290)

    if pose_name == "uul-present":
        lhand_mat = skin & (y >= 210) & (x < 65)
        rhand_mat = skin & (y >= 135) & (x > 215)
        legs_mat = skin & (y >= 260) & (np.abs(x - cx) <= 60)
        hand_mat = lhand_mat | rhand_mat | legs_mat
        face_mat = skin & (y < 140) & ~hand_mat
        # Separate gains for raised bright right palm vs relaxed left hand so combined & waist hands match idle
        regions = [
            ("face", face_mat & sol, ref_face, face_mat, (0.94, 1.06)),
            ("lhand", lhand_mat & sol, ref_hands, lhand_mat, (0.86, 1.06)),
            ("rhand", rhand_mat & sol, ref_hands, rhand_mat, (0.86, 1.06)),
            ("hoodie", hoodie_sample, ref_hoodie, hoodie_mat, (0.90, 1.12)),
        ]
    else:  # uul-listen
        # Sample actual palm below the finger-to-cheek crease (y=128..162, x=94..132)
        palm_core = (((x - 112.0) / 19.0) ** 2 + ((y - 144.0) / 18.0) ** 2) < 1.0
        palm_wide = (((x - 112.0) / 24.0) ** 2 + ((y - 144.0) / 22.0) ** 2) < 1.0
        chin_hand_samp = skin & sol & palm_core
        rhand_mat = skin & (y >= 205) & (x > 215)
        face_samp = skin & sol & (y < 115) & (np.abs(x - cx) < 85)
        # Plateau=1.0 inside palm_core with smooth sigma=5.5 px falloff across the finger crease
        palm_w = np.clip(ndimage.gaussian_filter((skin & palm_wide).astype(np.float32), 5.5) * 1.28, 0.0, 1.0) * skin.astype(np.float32)
        face_w = np.clip(ndimage.gaussian_filter((skin & (y < 155) & ~rhand_mat).astype(np.float32), 1.0) - palm_w, 0.0, 1.0)
        rhand_w = ndimage.gaussian_filter(rhand_mat.astype(np.float32), 1.0)
        hd_w = ndimage.gaussian_filter(hoodie_mat.astype(np.float32), 0.85)
        regions = [
            ("face", face_samp, ref_face, face_w, (0.94, 1.08)),
            ("chin_hand", chin_hand_samp, ref_hands, palm_w, (0.78, 1.06)),
            ("rhand", rhand_mat & sol, ref_hands, rhand_w, (0.88, 1.12)),
            ("hoodie", hoodie_sample, ref_hoodie, hd_w, (0.85, 1.58)),
        ]

    rgb = src[..., :3].copy()
    gains_log = {}
    for label, samp, ref_samp, mat_or_w, (lo_g, hi_g) in regions:
        if not samp.any() or not ref_samp.any():
            continue
        gain = np.clip(
            np.median(ref[ref_samp, :3], axis=0) / np.maximum(np.median(rgb[samp], axis=0), 1.0),
            lo_g,
            hi_g,
        )
        if mat_or_w.dtype == np.float32:
            w = mat_or_w[..., None]
        else:
            w = ndimage.gaussian_filter(mat_or_w.astype(np.float32), 0.85)[..., None]
        rgb = rgb + rgb * (gain - 1.0) * w
        gains_log[label] = [round(float(v), 4) for v in gain]

    if pose_name == "uul-listen":
        # Match hoodie YCbCr chroma statistics (mean & std) to uul-idle hoodie and smooth 8 px,
        # preserving Y luminance clay sculpt (same method as Wann PROVENANCE 2026-12-01).
        hd_mask = (rgb[..., 2] - rgb[..., 0] > 10.0) & sol & (y >= 110) & (y < 288)
        rr2, gg2, bb2 = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        yy = 0.299 * rr2 + 0.587 * gg2 + 0.114 * bb2
        cb = -0.168736 * rr2 - 0.331264 * gg2 + 0.5 * bb2
        cr = 0.5 * rr2 - 0.418688 * gg2 - 0.081312 * bb2

        ref_cb = -0.168736 * rr[ref_hoodie] - 0.331264 * rg[ref_hoodie] + 0.5 * rb[ref_hoodie]
        ref_cr = 0.5 * rr[ref_hoodie] - 0.418688 * rg[ref_hoodie] - 0.081312 * rb[ref_hoodie]

        wm = hd_mask.astype(np.float32)
        den = np.maximum(ndimage.gaussian_filter(wm, 8.0), 1e-5)
        cb_s = ndimage.gaussian_filter(cb * wm, 8.0) / den
        cr_s = ndimage.gaussian_filter(cr * wm, 8.0) / den
        cb_tgt = (cb_s - np.median(cb_s[hoodie_sample])) * (
            (ref_cb.std() * 0.78) / max(cb_s[hoodie_sample].std(), 1e-3)
        ) + np.median(ref_cb)
        cr_tgt = (cr_s - np.median(cr_s[hoodie_sample])) * (
            (ref_cr.std() * 0.78) / max(cr_s[hoodie_sample].std(), 1e-3)
        ) + np.median(ref_cr)

        blend = np.where(hd_mask, 1.0, ndimage.gaussian_filter(wm, 0.8))
        cb_n = cb * (1.0 - blend) + cb_tgt * blend
        cr_n = cr * (1.0 - blend) + cr_tgt * blend
        rgb[..., 0] = yy + 1.402 * cr_n
        rgb[..., 1] = yy - 0.344136 * cb_n - 0.714136 * cr_n
        rgb[..., 2] = yy + 1.772 * cb_n

    vis = src[..., 3] > 0
    src[vis, :3] = np.clip(np.round(rgb[vis]), 0, 255)
    out = clean_edge_rgba(Image.fromarray(src.astype(np.uint8), "RGBA"))
    return out, gains_log


def build_clay_blink(
    parent_path: pathlib.Path,
    out_path: pathlib.Path,
    char: str,
    eye_boxes: list[tuple[int, int, int, int]],
) -> dict:
    """Close eyes on CPU with Laplace clay fill + micro-grain + 3D calm downward crease.
    Every pixel outside the two eye ellipses and all alpha bytes stay byte-identical."""
    parent = Image.open(parent_path).convert("RGBA")
    orig = np.asarray(parent).copy()
    pixels = orig.copy()

    if char == "uul":
        tex_patch = orig[58:78, 118:158, :3].astype(np.float32)
        crease_rgb = np.array([82.0, 50.0, 38.0], dtype=np.float32)
    else:
        tex_patch = orig[70:92, 332:372, :3].astype(np.float32)
        crease_rgb = np.array([88.0, 56.0, 36.0], dtype=np.float32)
    tex_hp = tex_patch - ndimage.gaussian_filter(tex_patch, sigma=(1.2, 1.2, 0.0))

    for l, t, r, b in eye_boxes:
        region = pixels[t - 2 : b + 2, l - 2 : r + 2, :3]
        h, w = region.shape[:2]
        yy, xx = np.indices((h, w), dtype=np.float32)
        nx = (xx - (w - 1) / 2.0) / ((w - 4) / 2.0)
        ny = (yy - (h - 1) / 2.0) / ((h - 4) / 2.0)
        ell = nx * nx + ny * ny
        mask = ell < 1.0
        ring = (ell >= 1.0) & (ell < 1.50)

        vals = region.astype(np.float32)
        ring_px = vals[ring]
        if char == "zaff":
            warm_yellow = (ring_px[:, 0] - ring_px[:, 2]) > 65.0
            if warm_yellow.any():
                med = np.median(ring_px[warm_yellow], axis=0)
                pale_ring = ring & ((vals[..., 0] - vals[..., 2]) <= 65.0)
                vals_seed = vals.copy()
                vals_seed[pale_ring] = med
            else:
                vals_seed = vals.copy()
                med = np.median(ring_px, axis=0)
        else:
            vals_seed = vals.copy()
            med = np.median(ring_px, axis=0)

        vals_work = vals_seed.copy()
        vals_work[mask] = med
        kernel = np.array([[0.0, 0.25, 0.0], [0.25, 0.0, 0.25], [0.0, 0.25, 0.0]], dtype=np.float32)[..., None]
        for _ in range(450):
            vals_work[mask] = ndimage.convolve(vals_work, kernel)[mask]

        tiled_hp = np.resize(tex_hp, (h, w, 3))
        taper = np.clip((1.0 - ell) / 0.35, 0.0, 1.0)[..., None]
        vals_work = vals * (1.0 - taper) + (vals_work + 0.85 * tiled_hp) * taper

        ss = 4
        arc_crease = Image.new("L", (w * ss, h * ss), 0)
        arc_hi = Image.new("L", (w * ss, h * ss), 0)
        arc_sh = Image.new("L", (w * ss, h * ss), 0)
        box_arc = (w * 0.84, h * 0.55, w * 3.16, h * 2.75)
        ImageDraw.Draw(arc_hi).arc(
            (box_arc[0], box_arc[1] - 5.5, box_arc[2], box_arc[3] - 5.5),
            24, 156, fill=255, width=10,
        )
        ImageDraw.Draw(arc_sh).arc(
            (box_arc[0], box_arc[1] + 4.5, box_arc[2], box_arc[3] + 4.5),
            24, 156, fill=255, width=9,
        )
        ImageDraw.Draw(arc_crease).arc(
            box_arc, 20, 160, fill=255, width=12 if char == "uul" else 13,
        )

        op_hi = (np.asarray(arc_hi.resize((w, h), Image.Resampling.LANCZOS), np.float32) / 255.0) * taper[..., 0]
        op_sh = (np.asarray(arc_sh.resize((w, h), Image.Resampling.LANCZOS), np.float32) / 255.0) * taper[..., 0]
        op_cr = (np.asarray(arc_crease.resize((w, h), Image.Resampling.LANCZOS), np.float32) / 255.0) * mask

        vals_work = vals_work + (6.5 * op_hi[..., None])
        vals_work = vals_work * (1.0 - 0.12 * op_sh[..., None])
        vals_work = vals_work * (1.0 - op_cr[..., None]) + crease_rgb * op_cr[..., None]

        region[mask] = np.clip(np.round(vals_work[mask]), 0, 255).astype(np.uint8)

    assert np.array_equal(orig[..., 3], pixels[..., 3]), "Alpha channel changed during blink!"
    changed = (orig[..., :3] != pixels[..., :3]).any(axis=-1)
    cy, cx = np.where(changed)
    Image.fromarray(pixels, "RGBA").save(out_path, optimize=True)
    return {
        "changed_px": int(changed.sum()),
        "changed_bbox": (int(cx.min()), int(cy.min()), int(cx.max()), int(cy.max())),
        "alpha_identical": True,
    }


def encode_webp(png_path: pathlib.Path, webp_path: pathlib.Path) -> tuple[int, int, float]:
    chosen_q, chosen_size, chosen_psnr = 78, 0, 0.0
    for q in range(89, 77, -1):
        res = subprocess.run(
            [
                "cwebp",
                "-print_psnr",
                "-q",
                str(q),
                "-alpha_q",
                "90",
                "-m",
                "6",
                "-sharp_yuv",
                str(png_path),
                "-o",
                str(webp_path),
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        size = webp_path.stat().st_size
        psnr = float(re.search(r"Y-U-V-All-PSNR[^\n]+\s(\d+\.\d+) dB", res.stderr).group(1))
        chosen_q, chosen_size, chosen_psnr = q, size, psnr
        if size <= 14336:
            break
    return chosen_q, chosen_size, chosen_psnr


def rgb_to_lab(rgb: np.ndarray) -> np.ndarray:
    srgb = rgb / 255.0
    linear = np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)
    xyz = linear @ np.array(
        [
            [0.4124564, 0.2126729, 0.0193339],
            [0.3575761, 0.7151522, 0.1191920],
            [0.1804375, 0.0721750, 0.9503041],
        ]
    )
    xyzn = xyz / np.array([0.95047, 1.00000, 1.08883])
    delta = 6.0 / 29.0
    f = np.where(xyzn > delta**3, np.cbrt(xyzn), xyzn / (3.0 * delta**2) + 4.0 / 29.0)
    fx, fy, fz = f[..., 0], f[..., 1], f[..., 2]
    return np.stack([116.0 * fy - 16.0, 500.0 * (fx - fy), 200.0 * (fy - fz)], axis=-1)


def measure_sprite(im: Image.Image, char: str, full_top: int, full_h: int, pose_name: str = "") -> dict:
    a = np.asarray(im.convert("RGBA"), dtype=np.float32)
    r, g, b, al = np.moveaxis(a, -1, 0)
    y, x = np.indices(al.shape)
    vis = al > 8
    solid = al >= 240
    ym, xm = np.where(vis)

    ring = vis & ~ndimage.binary_erosion(solid, iterations=2)
    pink = int((ring & (r > g + 40.0) & (b > g + 20.0)).sum())

    dist = ndimage.distance_transform_edt(~solid)
    partial = vis & ~solid
    edge_w = float(np.percentile(dist[partial], 95)) if partial.any() else 0.0

    # Alpha silhouette (hole-filled) gives true geometric head width on transparent sprites,
    # avoiding register-pose's open-eye chroma-hole jump on zaff-blink.
    alpha_sil = ndimage.binary_fill_holes(ndimage.binary_opening(al > 32, np.ones((3, 3))))
    chroma_sil = REG.silhouette(im, char == "zaff")
    lo, hi = full_top + int(full_h * 0.08), full_top + int(full_h * 0.26)
    alpha_head_w = float(np.percentile(alpha_sil[lo:hi].sum(axis=1), 80))
    chroma_head_w = float(np.percentile(chroma_sil[lo:hi].sum(axis=1), 80))
    # For Uul, alpha_head_w == chroma_head_w (chroma=False). For Zaff, report both and
    # use alpha_head_w vs idle (true head silhouette) so closed eyes do not fake a 14 px jump.
    head_w = alpha_head_w if char == "zaff" else chroma_head_w

    cx = im.width / 2.0
    if char == "uul":
        skin = solid & (r - g > 10.0) & (g - b > 9.0) & (r > 138.0)
        hoodie = solid & (y >= 150) & (y < 216) & (np.abs(x - cx) < 57) & (b - r > 13.0)
        chin_hand = (
            skin & ((((x - 112.0) / 19.0) ** 2 + ((y - 144.0) / 18.0) ** 2) < 1.0)
            if "listen" in pose_name
            else np.zeros_like(skin)
        )
        face = skin & (y < 132) & (np.abs(x - cx) < 85) & ~chin_hand
        hands = (skin & (((y >= 135) & ((x < 68) | (x > 208))) | (y >= 215))) | chin_hand
        masks = {"skin": skin, "face": face, "hands": hands, "hoodie": hoodie}
        body_mask = hoodie
        nose_y = None
        rp_chin = None
    else:
        body = solid & (y >= 153) & (y < 300) & (np.abs(x - cx) < 80) & (r - g > 12.0) & (g - b > 35.0)
        belly = solid & (y >= 153) & (y < 300) & (np.abs(x - cx) < 65) & (r > 175.0) & (r - b < 50.0) & (r - g < 28.0)
        gear = solid & (y >= 128) & (y < 235) & (np.abs(x - cx) < 70) & (g - r > 9.0) & (g - b > 7.0)
        masks = {"body": body, "belly": belly, "gear": gear}
        body_mask = body
        nose = solid & (b > r + 15.0) & (r < 70.0) & (y < 165)
        nose_y = float(np.median(np.where(nose)[0])) if nose.any() else None
        hb = alpha_sil[full_top : full_top + int(full_h * 0.30)]
        hy = np.where(hb.any(axis=1))[0]
        rp_chin = int(full_top + hy.max()) if len(hy) else None

    medians = {
        k: np.median(rgb_to_lab(a[mk, :3]), axis=0) if mk.any() else None
        for k, mk in masks.items()
    }
    samples = a[body_mask, :3]
    ycbcr_mat = np.array([[-0.168736, 0.5], [-0.331264, -0.418688], [0.5, -0.081312]])
    cbcr_std = (samples @ ycbcr_mat).std(axis=0)

    return {
        "bbox": (int(xm.min()), int(ym.min()), int(xm.max()), int(ym.max())),
        "head": head_w,
        "chroma_head": chroma_head_w,
        "band": (lo, hi - 1),
        "medians": medians,
        "cbcr_std": (float(cbcr_std[0]), float(cbcr_std[1])),
        "edge_w": edge_w,
        "pink": pink,
        "nose_y": nose_y,
        "rp_chin": rp_chin,
        "a": a,
        "vis": vis,
    }


def head_top_h(im: Image.Image) -> tuple[int, int]:
    al = np.asarray(im.convert("RGBA"))[..., 3]
    ys = np.where(ndimage.binary_opening(al > 32, np.ones((3, 3))))[0]
    return int(ys.min()), int(ys.max() - ys.min() + 1)


def audit_sprite(
    name: str,
    full_im: Image.Image,
    ref_full: Image.Image,
    char: str,
    waist_cut: int,
    webp_path: pathlib.Path,
    q: int,
    size_b: int,
    psnr: float,
) -> dict:
    h_pose = head_top_h(full_im)
    h_ref = head_top_h(ref_full)
    im = full_im.crop((0, 0, full_im.width, waist_cut)) if waist_cut else full_im
    ref = ref_full.crop((0, 0, ref_full.width, waist_cut)) if waist_cut else ref_full

    v = measure_sprite(im, char, *h_pose, pose_name=name)
    base = measure_sprite(ref, char, *h_ref, pose_name="idle")
    if waist_cut and char == "uul":
        full_base = measure_sprite(ref_full, char, *h_ref, pose_name="idle")
        base["medians"]["hands"] = full_base["medians"]["hands"]

    webp_im = Image.open(webp_path).convert("RGBA")
    dec = measure_sprite(webp_im, char, *h_pose, pose_name=name)

    head_err_idle = abs(v["head"] / base["head"] - 1.0) * 100.0
    target_head = REG.TARGETS[char]["head"]
    # For open-eye poses chroma_head matches target_head (144.4 / 147.0); for closed-eye Zaff use idle comparison
    chroma_err_target = abs(v["chroma_head"] / target_head - 1.0) * 100.0 if not name.startswith("zaff-blink") else head_err_idle

    dE = {}
    for k, val in v["medians"].items():
        if val is not None and base["medians"][k] is not None:
            dE[k] = float(np.linalg.norm(val - base["medians"][k]))
        else:
            dE[k] = float("nan")

    x0, y0, x1, y1 = v["bbox"]
    side_margin = min(x0, im.width - 1 - x1)
    baseline_target = REG.TARGETS[char]["baseline"]
    if waist_cut:
        baseline_ok = y1 == waist_cut - 1
    else:
        baseline_ok = abs(y1 - baseline_target) <= 1
        if name == "zaff-cheer-ground":
            chin_diff = abs((v["rp_chin"] or 0) - (base["rp_chin"] or 0))
            nose_diff = abs((v["nose_y"] or 0.0) - (base["nose_y"] or 0.0))
            baseline_ok = baseline_ok and (chin_diff <= 2) and (nose_diff <= 2.0)

    edge_err = abs(v["edge_w"] - base["edge_w"])
    union = v["vis"] | base["vis"]
    diff = np.abs(v["a"][..., :3] - base["a"][..., :3]).mean(axis=-1)
    if char == "uul":
        face_sl = np.s_[10:130, 70:225]
        torso_sl = np.s_[150 : min(300, im.height), :]
    else:
        face_sl = np.s_[50:170, 260:440]
        torso_sl = np.s_[200 : min(340, im.height), 280:430]
    iou = float((v["vis"] & base["vis"]).sum() / union.sum())
    face_mad = float(diff[face_sl][union[face_sl]].mean())
    torso_mad = float(diff[torso_sl][union[torso_sl]].mean())

    if char == "uul":
        de_pass = all(not np.isnan(dE[k]) and dE[k] < 5.0 for k in ("skin", "face", "hands", "hoodie"))
        cbcr_ok = max(v["cbcr_std"]) <= 3.0
    else:
        de_pass = all(not np.isnan(dE[k]) and dE[k] < 5.0 for k in ("body", "belly", "gear"))
        # Approved Zaff rule: yellow gradient Cb/Cr SD <= idle + 1.0
        cbcr_ok = (v["cbcr_std"][0] <= base["cbcr_std"][0] + 1.0) and (
            v["cbcr_std"][1] <= base["cbcr_std"][1] + 1.0
        )

    reach_ok = (not name.startswith("uul-present")) or (x1 <= 270)
    failures = []
    checks = [
        (max(head_err_idle, chroma_err_target) <= 2.0, "head width"),
        (de_pass, "colour dE"),
        (baseline_ok, "baseline/chin"),
        (y0 >= 4 and side_margin >= 4, "margins"),
        (reach_ok, "reach x<=270"),
        (v["pink"] == 0 and dec["pink"] == 0, "pink matte"),
        (edge_err <= 1.0, "edge width"),
        (cbcr_ok, "body Cb/Cr std"),
        (size_b <= 14336 and psnr >= 39.0, "WebP/PSNR"),
    ]
    for ok, label in checks:
        if not ok:
            failures.append(label)

    trans_class = "X" if (iou >= 0.98 and torso_mad < 6.0) else "C"
    return {
        "sprite": name,
        "char": char,
        "waist": bool(waist_cut),
        "head": v["head"],
        "chroma_head": v["chroma_head"],
        "base_head": base["head"],
        "base_chroma_head": base["chroma_head"],
        "head_err_idle": head_err_idle,
        "chroma_err_target": chroma_err_target,
        "band": v["band"],
        "dE": dE,
        "bbox": v["bbox"],
        "side_margin": side_margin,
        "nose_y": v["nose_y"],
        "base_nose_y": base["nose_y"],
        "rp_chin": v["rp_chin"],
        "base_rp_chin": base["rp_chin"],
        "pink_png": v["pink"],
        "pink_webp": dec["pink"],
        "edge_w": v["edge_w"],
        "base_edge_w": base["edge_w"],
        "cbcr_std": v["cbcr_std"],
        "base_cbcr_std": base["cbcr_std"],
        "q": q,
        "bytes": size_b,
        "psnr": psnr,
        "iou": iou,
        "face_mad": face_mad,
        "torso_mad": torso_mad,
        "trans_class": trans_class,
        "failures": failures,
    }


def make_contact_sheet(entries: list[tuple[str, Image.Image, Image.Image]], out_path: pathlib.Path) -> None:
    bgs = [
        ("Cream #FFFDF9", "#FFFDF9", "#1F2328"),
        ("Deep Green #17382B", "#17382B", "#F3EFE4"),
        ("Paper #FBF8EF", "#FBF8EF", "#1F2328"),
        ("White #FFFFFF", "#FFFFFF", "#1F2328"),
    ]
    span = 148
    pair_2x_w = span * 8 + 16
    col_w = pair_2x_w + 24
    header_h = 28
    row_heights = [header_h + right.height + 8 + right.height * 2 + 16 for _, _, right in entries]
    sheet = Image.new("RGB", (col_w * len(bgs), sum(row_heights)), "#F4F1EA")
    draw = ImageDraw.Draw(sheet)

    y_cursor = 0
    for (name, idle_im, cand_im), rh in zip(entries, row_heights):
        mid = 138 if name.startswith("uul") else 352
        c_idle = idle_im.crop((max(0, mid - span), 0, min(idle_im.width, mid + span), idle_im.height))
        c_cand = cand_im.crop((max(0, mid - span), 0, min(cand_im.width, mid + span), cand_im.height))
        for col_idx, (bg_label, bg_hex, fg_hex) in enumerate(bgs):
            x0 = col_idx * col_w
            draw.rectangle((x0, y_cursor, x0 + col_w - 1, y_cursor + rh - 1), fill=bg_hex)
            draw.text(
                (x0 + 10, y_cursor + 7),
                f"{name}  |  left: idle, right: candidate  |  {bg_label}  (top 1x, bottom 2x)",
                fill=fg_hex,
            )
            y1 = y_cursor + header_h
            sheet.paste(c_idle, (x0 + 12, y1), c_idle)
            sheet.paste(c_cand, (x0 + 12 + c_idle.width + 12, y1), c_cand)

            y2 = y1 + cand_im.height + 8
            c_idle_2x = c_idle.resize((c_idle.width * 2, c_idle.height * 2), Image.Resampling.NEAREST)
            c_cand_2x = c_cand.resize((c_cand.width * 2, c_cand.height * 2), Image.Resampling.NEAREST)
            sheet.paste(c_idle_2x, (x0 + 12, y2), c_idle_2x)
            sheet.paste(c_cand_2x, (x0 + 12 + c_idle_2x.width + 12, y2), c_cand_2x)
        y_cursor += rh

    sheet.save(out_path, compress_level=6)


def main() -> int:
    uul_idle = Image.open(HERE / "uul-idle.png").convert("RGBA")
    zaff_idle_raw = Image.open(HERE / "zaff-idle.png").convert("RGBA")
    zaff_idle_clean = clean_edge_rgba(zaff_idle_raw)
    zaff_idle_clean.save(HERE / "zaff-idle-despilled.png", optimize=True)

    gains = {}
    for pose_name, (char, raw_path) in SELECTED_RAW.items():
        reg_im = key_and_register(raw_path, char, pose_name=pose_name)
        if char == "uul":
            reg_im, g_log = match_uul_palette(reg_im, uul_idle, pose_name=pose_name)
            gains[pose_name] = g_log
        reg_im.save(PKG / f"{pose_name}.png", optimize=True)

    blink_meta = {}
    blink_meta["uul-listen-closed"] = build_clay_blink(
        PKG / "uul-listen.png",
        PKG / "uul-listen-closed.png",
        "uul",
        [(95, 81, 132, 106), (161, 81, 199, 106)],
    )
    blink_meta["zaff-blink"] = build_clay_blink(
        HERE / "zaff-idle-despilled.png",
        PKG / "zaff-blink.png",
        "zaff",
        [(294, 97, 329, 128), (375, 97, 410, 128)],
    )

    order = [
        ("uul-present", "uul"),
        ("uul-listen", "uul"),
        ("uul-listen-closed", "uul"),
        ("zaff-cheer-ground", "zaff"),
        ("zaff-blink", "zaff"),
    ]
    results = []
    sheet_entries = []

    for base_name, char in order:
        full_png = PKG / f"{base_name}.png"
        full_im = Image.open(full_png).convert("RGBA")
        ref_full = uul_idle if char == "uul" else zaff_idle_raw
        waist_y = REG.TARGETS[char]["waist"]

        for cut in (0, waist_y):
            sp_name = base_name if not cut else f"{base_name}-waist"
            png_p = PKG / f"{sp_name}.png"
            webp_p = PKG / f"{sp_name}.webp"
            if cut:
                full_im.crop((0, 0, full_im.width, cut)).save(png_p, optimize=True)
            q, sz, psnr = encode_webp(png_p, webp_p)
            res = audit_sprite(sp_name, full_im, ref_full, char, cut, webp_p, q, sz, psnr)
            results.append(res)
            if not cut:
                sheet_entries.append((sp_name, ref_full, full_im))
            else:
                sheet_entries.append(
                    (
                        sp_name,
                        ref_full.crop((0, 0, ref_full.width, cut)),
                        full_im.crop((0, 0, full_im.width, cut)),
                    )
                )

    make_contact_sheet(sheet_entries, PKG / "contact-sheet.png")

    summary = {"gains": gains, "blink_meta": blink_meta, "results": results}
    (HERE / "audit-results.json").write_text(json.dumps(summary, indent=2))
    for r in results:
        print(
            f"{r['sprite']:24s} | head={r['head']:.1f} (idle {r['head_err_idle']:.2f}%, chroma {r['chroma_head']:.1f}) | "
            f"dE={ {k: round(v, 2) for k, v in r['dE'].items()} } | "
            f"bbox={r['bbox']} side={r['side_margin']} | pink={r['pink_png']}/{r['pink_webp']} | "
            f"cbcr={r['cbcr_std'][0]:.2f}/{r['cbcr_std'][1]:.2f} | "
            f"q={r['q']} {r['bytes']}B {r['psnr']:.2f}dB | "
            f"IoU={r['iou']:.3f} face={r['face_mad']:.1f} torso={r['torso_mad']:.1f} | "
            f"status={'PASS' if not r['failures'] else 'FAIL: ' + ', '.join(r['failures'])}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
