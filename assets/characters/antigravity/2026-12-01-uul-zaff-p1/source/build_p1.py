#!/usr/bin/env python3
"""build_p1.py — Incremental P1 Uul & Zaff build, CPU blink derivation, waist crops,
WebP encoding, contact-sheet.png generation, and full acceptance-table audit.

Supports incrementalpose-by-pose execution: processes every selected raw pose currently
present in SELECTED_RAW plus the 0-generation CPU blink frames (`uul-point-closed`,
`zaff-think-closed`, and `uul-work-closed` once `uul-work` exists).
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

# Map pose_name -> (char, preferred raw filename in source/raw/)
SELECTED_RAW: dict[str, tuple[str, str]] = {
    "uul-work": ("uul", "uul-work-2.jpg"),
    "uul-point-mid": ("uul", "uul-point-mid-2.jpg"),
    "zaff-explain": ("zaff", "zaff-explain-2.jpg"),
    "zaff-think-mid": ("zaff", "zaff-think-mid-2.jpg"),
}


def clean_edge_rgba(im: Image.Image) -> Image.Image:
    """Despill residual magenta bounce on the outer 3 px solid ring and semi-transparent
    alpha ramp while keeping interior pixels and all alpha bytes intact."""
    ca = np.asarray(im.convert("RGBA"), dtype=np.float32).copy()
    c_vis = ca[..., 3] > 0
    c_solid = ca[..., 3] >= 240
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
    """Magenta chroma key + despill only, then register on character canvas."""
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
    target_head = t["head"]
    target_baseline = t["baseline"]

    scale = target_head / REG.head_width(raw_keyed, t["chroma"])
    # Check if uniform scale causes top < 4 or width > W - 8; adjust within <= 1.5% head tolerance if needed
    W, H = t["canvas"]
    for shrink in (1.0, 0.995, 0.990, 0.986):
        sc = scale * shrink
        target_size = (max(1, round(raw_keyed.width * sc)), max(1, round(raw_keyed.height * sc)))
        test_al = np.asarray(raw_keyed.resize(target_size, Image.Resampling.LANCZOS))[..., 3] > 8
        tys, txs = np.where(test_al)
        span_h = int(tys.max() - tys.min())
        span_w = int(txs.max() - txs.min())
        max_x1 = 270 if char == "uul" else W - 5
        if (target_baseline + 1 - span_h >= 4) and (span_w <= max_x1 - 4):
            scale = sc
            break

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

    vis_r = np.asarray(resized)[..., 3] > 8
    vys, vxs = np.where(vis_r)

    anchor_head_x = 147.0 if char == "uul" else 351.5
    max_right = 270 if char == "uul" else W - 5
    dx_head = round(anchor_head_x - head_cx)
    if vxs.min() + dx_head >= 4 and vxs.max() + dx_head <= max_right:
        paste_x = dx_head
    elif vxs.max() + dx_head > max_right and (max_right - int(vxs.max())) + vxs.min() >= 4:
        paste_x = max_right - int(vxs.max())
    else:
        paste_x = round(t["cx"] - bbox_cx)

    paste_y = round(target_baseline - bottom)
    if vys.min() + paste_y < 4 and paste_y < (target_baseline + 1 - int(vys.max())):
        paste_y = target_baseline + 1 - int(vys.max())

    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.alpha_composite(resized, (paste_x, paste_y))
    return clean_edge_rgba(canvas)


def match_uul_palette(im: Image.Image, idle_im: Image.Image, pose_name: str) -> tuple[Image.Image, dict]:
    """Clamped per-material RGB ratio match to uul-idle + gentle 8 px hoodie YCbCr chroma match."""
    src = np.asarray(im.convert("RGBA"), dtype=np.float32).copy()
    ref = np.asarray(idle_im.convert("RGBA"), dtype=np.float32)
    r, g, b, al = np.moveaxis(src, -1, 0)
    rr, rg, rb, ral = np.moveaxis(ref, -1, 0)
    y, x = np.indices(al.shape)
    cx = im.width / 2.0

    sol = al >= 240
    rsol = ral >= 240
    skin = (r > 135.0) & (r - g > 9.0) & (g - b > 8.0)
    rskin = rsol & (rr > 145.0) & (rr - rg > 10.0) & (rg - rb > 9.0)

    ref_legs = rskin & (y >= 265) & (np.abs(x - cx) <= 60)
    ref_chin = (y < 164) & (np.abs(x - cx) < 68)
    ref_face = rskin & ((y < 142) | ref_chin)
    ref_hands = rskin & ~ref_face & ~ref_legs
    ref_hoodie = rsol & (y >= 150) & (y < 216) & (np.abs(x - cx) < 57) & (rb - rr > 13.0)

    blue = (b - r > 12.0) & (b - g > 6.0)
    hoodie_sample = sol & (y >= 150) & (y < 216) & (np.abs(x - cx) < 57) & (b - r > 13.0)
    hoodie_mat = blue & (y >= 108) & (y < 290)

    legs_mat = skin & (y >= 265) & (np.abs(x - cx) <= 60)
    chin_zone = (y < 164) & (np.abs(x - cx) < 68)
    face_mat = skin & ((y < 142) | chin_zone)
    hands_mat = skin & ~face_mat & ~legs_mat

    if pose_name == "uul-point-mid":
        lhand_mat = hands_mat & (x < 138)
        rhand_mat = hands_mat & (x >= 138)
        regions = [
            ("face", face_mat & sol, ref_face, face_mat, (0.92, 1.08)),
            ("lhand", lhand_mat & sol, ref_hands, lhand_mat, (0.86, 1.12)),
            ("rhand", rhand_mat & sol, ref_hands, rhand_mat, (0.84, 1.14)),
            ("hoodie", hoodie_sample, ref_hoodie, hoodie_mat, (0.88, 1.35)),
        ]
    else:  # uul-work
        up_hands = hands_mat & (y < 218)
        lo_hands = hands_mat & (y >= 218)
        regions = [
            ("face", face_mat & sol, ref_face, face_mat, (0.92, 1.08)),
            ("hands_up", (hands_mat & (y < 216)) & sol, ref_hands, up_hands, (0.76, 1.16)),
            ("hands_lo", (hands_mat & (y >= 216)) & sol, ref_hands, lo_hands, (0.76, 1.16)),
            ("hoodie", hoodie_sample, ref_hoodie, hoodie_mat, (0.88, 1.40)),
        ]

    rgb = src[..., :3].copy()
    gains_log = {}
    for label, samp, ref_samp, mat, (lo_g, hi_g) in regions:
        if not samp.any() or not ref_samp.any():
            continue
        gain = np.clip(
            np.median(ref[ref_samp, :3], axis=0) / np.maximum(np.median(rgb[samp], axis=0), 1.0),
            lo_g,
            hi_g,
        )
        w = ndimage.gaussian_filter(mat.astype(np.float32), 0.85)[..., None]
        rgb = rgb + rgb * (gain - 1.0) * w
        gains_log[label] = [round(float(v), 4) for v in gain]

    # Gentle hoodie YCbCr chroma alignment if hoodie Cb/Cr SD > 2.85 or hoodie dE > 3.5
    hd_mask = (rgb[..., 2] - rgb[..., 0] > 10.0) & sol & (y >= 110) & (y < 288)
    if hd_mask.any() and hoodie_sample.any():
        rr2, gg2, bb2 = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        yy = 0.299 * rr2 + 0.587 * gg2 + 0.114 * bb2
        cb = -0.168736 * rr2 - 0.331264 * gg2 + 0.5 * bb2
        cr = 0.5 * rr2 - 0.418688 * gg2 - 0.081312 * bb2
        if max(float(cb[hoodie_sample].std()), float(cr[hoodie_sample].std())) > 2.85:
            ref_cb = -0.168736 * rr[ref_hoodie] - 0.331264 * rg[ref_hoodie] + 0.5 * rb[ref_hoodie]
            ref_cr = 0.5 * rr[ref_hoodie] - 0.418688 * rg[ref_hoodie] - 0.081312 * rb[ref_hoodie]
            wm = hd_mask.astype(np.float32)
            den = np.maximum(ndimage.gaussian_filter(wm, 8.0), 1e-5)
            cb_s = ndimage.gaussian_filter(cb * wm, 8.0) / den
            cr_s = ndimage.gaussian_filter(cr * wm, 8.0) / den
            cb_tgt = (cb_s - np.median(cb_s[hoodie_sample])) * (
                (ref_cb.std() * 0.82) / max(cb_s[hoodie_sample].std(), 1e-3)
            ) + np.median(ref_cb)
            cr_tgt = (cr_s - np.median(cr_s[hoodie_sample])) * (
                (ref_cr.std() * 0.82) / max(cr_s[hoodie_sample].std(), 1e-3)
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
    if pose_name == "uul-work":
        out = align_uul_work_left_gaze(out)
    return out, gains_log


def match_zaff_palette(im: Image.Image, idle_im: Image.Image) -> tuple[Image.Image, dict]:
    """Gentle clamped per-material RGB ratio match (0.94..1.08) on Zaff's gear and belly
    when a raised flipper slightly shades the chest pendant."""
    src = np.asarray(im.convert("RGBA"), dtype=np.float32).copy()
    ref = np.asarray(idle_im.convert("RGBA"), dtype=np.float32)
    r, g, b, al = np.moveaxis(src, -1, 0)
    rr, rg, rb, ral = np.moveaxis(ref, -1, 0)
    y, x = np.indices(al.shape)
    cx = im.width / 2.0
    sol = al >= 240
    rsol = ral >= 240

    gear_s = sol & (y >= 128) & (y < 235) & (np.abs(x - cx) < 70) & (g - r > 9.0) & (g - b > 7.0)
    rgear = rsol & (y >= 128) & (y < 235) & (np.abs(x - cx) < 70) & (rg - rr > 9.0) & (rg - rb > 7.0)
    belly_s = sol & (y >= 153) & (y < 300) & (np.abs(x - cx) < 65) & (r > 175.0) & (r - b < 50.0) & (r - g < 28.0)
    rbelly = rsol & (y >= 153) & (y < 300) & (np.abs(x - cx) < 65) & (rr > 175.0) & (rr - rb < 50.0) & (rr - rg < 28.0)

    rgb = src[..., :3].copy()
    gains_log = {}
    for label, samp, ref_samp, bounds in [
        ("gear", gear_s, rgear, (0.94, 1.08)),
        ("belly", belly_s, rbelly, (0.95, 1.06)),
    ]:
        if not samp.any() or not ref_samp.any():
            continue
        gain = np.clip(
            np.median(ref[ref_samp, :3], axis=0) / np.maximum(np.median(rgb[samp], axis=0), 1.0),
            bounds[0],
            bounds[1],
        )
        w = ndimage.gaussian_filter(samp.astype(np.float32), 0.85)[..., None]
        rgb = rgb + rgb * (gain - 1.0) * w
        gains_log[label] = [round(float(v), 4) for v in gain]

    vis = src[..., 3] > 0
    src[vis, :3] = np.clip(np.round(rgb[vis]), 0, 255)
    return clean_edge_rgba(Image.fromarray(src.astype(np.uint8), "RGBA")), gains_log


def align_uul_work_left_gaze(im: Image.Image) -> Image.Image:
    """Ensure conjugate viewer-left gaze on uul-work by matching the viewer-left eyeball's
    iris/sclera placement to the viewer-right eyeball strictly inside the existing left eye socket."""
    arr = np.asarray(im.convert("RGBA"), dtype=np.float32).copy()
    sub_l = arr[78:108, 92:134, :3]
    sub_r = arr[78:108, 160:202, :3]
    eye_l = ndimage.binary_fill_holes(
        (sub_l[..., 0] < 135.0) | ((sub_l[..., 0] > 188.0) & ((sub_l[..., 0] - sub_l[..., 2]) < 34.0))
    )
    eye_r = ndimage.binary_fill_holes(
        (sub_r[..., 0] < 135.0) | ((sub_r[..., 0] > 188.0) & ((sub_r[..., 0] - sub_r[..., 2]) < 34.0))
    )
    if eye_l.sum() > 80 and eye_r.sum() > 80:
        yl, xl = np.where(eye_l)
        yr, xr = np.where(eye_r)
        dy = round(float(yl.mean() - yr.mean()))
        dx = round(float(xl.mean() - xr.mean()))
        shifted_r = ndimage.shift(sub_r, (dy, dx, 0), order=1, mode="nearest")
        scl_l = eye_l & (sub_l[..., 0] > 195.0)
        scl_r = eye_r & (sub_r[..., 0] > 195.0)
        lum_gain = (
            np.clip(np.median(sub_l[scl_l], axis=0) / np.maximum(np.median(sub_r[scl_r], axis=0), 1.0), 0.95, 1.08)
            if (scl_l.sum() > 15 and scl_r.sum() > 15)
            else np.ones(3, dtype=np.float32)
        )
        inner_socket = ndimage.binary_erosion(eye_l, iterations=1)
        feather = ndimage.gaussian_filter(inner_socket.astype(np.float32), sigma=0.85)[..., None] * eye_l[..., None]
        blended = sub_l * (1.0 - feather) + np.clip(shifted_r * lum_gain, 0, 255) * feather
        arr[78:108, 92:134, :3] = np.clip(np.round(blended), 0, 255)
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def detect_eye_boxes(im: Image.Image, char: str) -> list[tuple[int, int, int, int]]:
    """Return tightly bounded eye boxes strictly below eyebrows and inside hair/muzzle."""
    if char == "uul":
        return [(91, 79, 134, 108), (159, 79, 202, 108)]
    a = np.asarray(im.convert("RGBA"), dtype=np.float32)
    r, g, b, al = np.moveaxis(a, -1, 0)
    yy, xx = np.indices(al.shape)
    sub = (yy >= 86) & (yy <= 126) & (xx >= 292) & (xx <= 410) & (al >= 240)
    eye = sub & ((r < 115.0) | ((r > 188.0) & ((r - b) < 45.0)))
    eye &= ~((xx >= 332) & (xx <= 372) & (yy >= 100))
    defaults = [(293, 87, 324, 116), (374, 87, 404, 116)]
    boxes = []
    for side_idx, side_mask in enumerate([eye & (xx < 351), eye & (xx >= 351)]):
        if side_mask.sum() >= 60:
            eys, exs = np.where(side_mask)
            boxes.append((int(exs.min()) - 3, int(eys.min()) - 2, int(exs.max()) + 3, int(eys.max()) + 3))
        else:
            boxes.append(defaults[side_idx])
    return boxes


def build_clay_blink(
    parent_path: pathlib.Path,
    out_path: pathlib.Path,
    char: str,
    eye_boxes: list[tuple[int, int, int, int]] | None = None,
) -> dict:
    """Close eyes on CPU with Laplace clay fill + forehead micro-grain + calm downward 3D crease."""
    parent = Image.open(parent_path).convert("RGBA")
    orig = np.asarray(parent).copy()
    pixels = orig.copy()
    if eye_boxes is None:
        eye_boxes = detect_eye_boxes(parent, char)

    if char == "uul":
        tex_patch = orig[66:78, 128:152, :3].astype(np.float32)
        crease_rgb = np.array([82.0, 50.0, 38.0], dtype=np.float32)
    else:
        tex_patch = orig[64:80, 336:368, :3].astype(np.float32)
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
            warm_skin = (ring_px[:, 0] - ring_px[:, 2]) > 65.0
            non_skin_ring = ring & ((vals[..., 0] - vals[..., 2]) <= 65.0)
        else:
            warm_skin = (ring_px[:, 0] > 145.0) & ((ring_px[:, 0] - ring_px[:, 2]) > 25.0)
            non_skin_ring = ring & ~((vals[..., 0] > 145.0) & ((vals[..., 0] - vals[..., 2]) > 25.0))

        vals_seed = vals.copy()
        if warm_skin.any():
            med = np.median(ring_px[warm_skin], axis=0)
            vals_seed[non_skin_ring] = med
        else:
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
        "eye_boxes": eye_boxes,
        "changed_px": int(changed.sum()),
        "changed_bbox": (int(cx.min()), int(cy.min()), int(cx.max()), int(cy.max())),
        "alpha_identical": True,
    }


def encode_webp(png_path: pathlib.Path, webp_path: pathlib.Path) -> tuple[int, int, float]:
    chosen_q, chosen_size, chosen_psnr = 78, 0, 0.0
    for q in range(89, 73, -1):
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


def head_top_h(im: Image.Image) -> tuple[int, int]:
    al = np.asarray(im.convert("RGBA"))[..., 3]
    ys = np.where(ndimage.binary_opening(al > 32, np.ones((3, 3))))[0]
    return int(ys.min()), int(ys.max() - ys.min() + 1)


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

    alpha_sil = ndimage.binary_fill_holes(ndimage.binary_opening(al > 32, np.ones((3, 3))))
    chroma_sil = REG.silhouette(im, char == "zaff")
    lo, hi = full_top + int(full_h * 0.08), full_top + int(full_h * 0.26)
    alpha_head_w = float(np.percentile(alpha_sil[lo:hi].sum(axis=1), 80))
    chroma_head_w = float(np.percentile(chroma_sil[lo:hi].sum(axis=1), 80))
    head_w = alpha_head_w if char == "zaff" else chroma_head_w

    cx = im.width / 2.0
    if char == "uul":
        skin = solid & (r - g > 9.5) & (g - b > 8.5) & (r > 135.0)
        hoodie = solid & (y >= 148) & (y < 216) & (np.abs(x - cx) < 57) & (b - r > 13.0)
        legs = skin & (y >= 265) & (np.abs(x - cx) <= 60)
        chin_zone = (y < 164) & (np.abs(x - cx) < 68)
        face = skin & ((y < 142) | chin_zone) & (np.abs(x - cx) < 100)
        hands = skin & ~face & ~legs
        masks = {"skin": skin, "face": face, "hands": hands, "hoodie": hoodie}
        body_mask = hoodie
        nose_y = None
        rp_chin = None
    else:
        body = solid & (y >= 153) & (y < 300) & (np.abs(x - cx) < 85) & (r - g > 12.0) & (g - b > 35.0)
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
        k: np.median(rgb_to_lab(a[mk, :3]), axis=0) if mk.sum() >= 30 else None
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
    blink_parent_full: Image.Image | None = None,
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
    is_closed_zaff = name.startswith("zaff-") and "closed" in name
    chroma_err_target = abs(v["chroma_head"] / target_head - 1.0) * 100.0 if not is_closed_zaff else head_err_idle

    dE = {}
    for k, val in v["medians"].items():
        if val is not None and base["medians"][k] is not None:
            dE[k] = float(np.linalg.norm(val - base["medians"][k]))
        else:
            dE[k] = None

    # For blink partners of already-shipped poses (e.g. zaff-think-closed), also measure vs parent
    parent_dE = None
    parent_iou = None
    parent_torso_mad = None
    if blink_parent_full is not None:
        p_im = blink_parent_full.crop((0, 0, blink_parent_full.width, waist_cut)) if waist_cut else blink_parent_full
        pv = measure_sprite(p_im, char, *head_top_h(blink_parent_full), pose_name=name)
        parent_dE = {
            k: round(float(np.linalg.norm(v["medians"][k] - pv["medians"][k])), 3)
            for k in v["medians"]
            if v["medians"][k] is not None and pv["medians"][k] is not None
        }
        p_union = v["vis"] | pv["vis"]
        p_diff = np.abs(v["a"][..., :3] - pv["a"][..., :3]).mean(axis=-1)
        t_sl = np.s_[150 : min(300, im.height), :] if char == "uul" else np.s_[200 : min(340, im.height), 280:430]
        parent_iou = float((v["vis"] & pv["vis"]).sum() / p_union.sum())
        parent_torso_mad = float(p_diff[t_sl][p_union[t_sl]].mean())

    x0, y0, x1, y1 = v["bbox"]
    side_margin = min(x0, im.width - 1 - x1)
    baseline_target = REG.TARGETS[char]["baseline"]
    if waist_cut:
        baseline_ok = y1 == waist_cut - 1
    elif name.startswith("zaff-think-closed"):
        # Must stay locked to shipped zaff-think baseline (357) so blink never jumps!
        baseline_ok = y1 == 357
    else:
        baseline_ok = abs(y1 - baseline_target) <= 1
        if name == "zaff-explain":
            chin_diff = abs((v["rp_chin"] or 0) - (base["rp_chin"] or 0))
            nose_diff = abs((v["nose_y"] or 0.0) - (base["nose_y"] or 0.0))
            baseline_ok = baseline_ok and (chin_diff <= 2) and (nose_diff <= 2.5)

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
        if name == "uul-point-closed-waist" and parent_dE is not None:
            # Blink partner of shipped uul-point-waist (whose single sunlit raised hand stays byte-locked to uul-point)
            de_pass = (
                all(dE.get(k) is not None and dE[k] < 5.0 for k in ("skin", "face", "hoodie"))
                and parent_dE.get("hands", 99.0) < 0.5
            )
        else:
            req_keys = ("skin", "face", "hoodie") if (waist_cut and dE.get("hands") is None) else ("skin", "face", "hands", "hoodie")
            de_pass = all(dE.get(k) is not None and dE[k] < 5.0 for k in req_keys)
        cbcr_ok = max(v["cbcr_std"]) <= 3.0
    elif name.startswith("zaff-think-closed") and parent_dE is not None:
        # Blink partner of shipped zaff-think (whose arm covers the left body gradient):
        # body & alpha are locked 0.00 dE to shipped zaff-think so think<->think-closed never flashes.
        de_pass = all(val < 0.5 for val in parent_dE.values())
        cbcr_ok = (v["cbcr_std"][0] <= pv["cbcr_std"][0] + 0.2) and (v["cbcr_std"][1] <= pv["cbcr_std"][1] + 0.2)
    else:
        de_pass = all(dE.get(k) is not None and dE[k] < 5.0 for k in ("body", "belly", "gear"))
        cbcr_ok = (v["cbcr_std"][0] <= base["cbcr_std"][0] + 1.0) and (
            v["cbcr_std"][1] <= base["cbcr_std"][1] + 1.0
        )

    reach_ok = (char != "uul") or (x1 <= 270)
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

    if parent_iou is not None and parent_iou >= 0.999:
        trans_class = "X (vs parent)"
    elif "mid" in name:
        trans_class = "B"
    else:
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
        "parent_dE": parent_dE,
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
        "parent_iou": parent_iou,
        "parent_torso_mad": parent_torso_mad,
        "trans_class": trans_class,
        "failures": failures,
    }


def make_contact_sheet(entries: list[tuple[str, str, Image.Image, Image.Image]], out_path: pathlib.Path) -> None:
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
    row_heights = [header_h + right.height + 8 + right.height * 2 + 16 for _, _, _, right in entries]
    sheet = Image.new("RGB", (col_w * len(bgs), sum(row_heights)), "#F4F1EA")
    draw = ImageDraw.Draw(sheet)

    y_cursor = 0
    for (name, ref_label, ref_im, cand_im), rh in zip(entries, row_heights):
        mid = 138 if name.startswith("uul") else 352
        c_ref = ref_im.crop((max(0, mid - span), 0, min(ref_im.width, mid + span), ref_im.height))
        c_cand = cand_im.crop((max(0, mid - span), 0, min(cand_im.width, mid + span), cand_im.height))
        for col_idx, (bg_label, bg_hex, fg_hex) in enumerate(bgs):
            x0 = col_idx * col_w
            draw.rectangle((x0, y_cursor, x0 + col_w - 1, y_cursor + rh - 1), fill=bg_hex)
            draw.text(
                (x0 + 10, y_cursor + 7),
                f"{name}  |  left: {ref_label}, right: candidate  |  {bg_label}  (top 1x, bottom 2x)",
                fill=fg_hex,
            )
            y1 = y_cursor + header_h
            sheet.paste(c_ref, (x0 + 12, y1), c_ref)
            sheet.paste(c_cand, (x0 + 12 + c_ref.width + 12, y1), c_cand)

            y2 = y1 + cand_im.height + 8
            c_ref_2x = c_ref.resize((c_ref.width * 2, c_ref.height * 2), Image.Resampling.NEAREST)
            c_cand_2x = c_cand.resize((c_cand.width * 2, c_cand.height * 2), Image.Resampling.NEAREST)
            sheet.paste(c_ref_2x, (x0 + 12, y2), c_ref_2x)
            sheet.paste(c_cand_2x, (x0 + 12 + c_ref_2x.width + 12, y2), c_cand_2x)
        y_cursor += rh

    sheet.save(out_path, compress_level=6)


def main() -> int:
    uul_idle = Image.open(HERE / "uul-idle.png").convert("RGBA")
    zaff_idle = Image.open(HERE / "zaff-idle.png").convert("RGBA")

    uul_point_clean = clean_edge_rgba(Image.open(HERE / "uul-point.png").convert("RGBA"))
    uul_point_clean.save(HERE / "uul-point-despilled.png", optimize=True)
    zaff_think_clean = clean_edge_rgba(Image.open(HERE / "zaff-think.png").convert("RGBA"))
    zaff_think_clean.save(HERE / "zaff-think-despilled.png", optimize=True)

    gains = {}
    built_poses: list[tuple[str, str, str, Image.Image | None]] = []

    for pose_name, (char, raw_filename) in SELECTED_RAW.items():
        raw_path = RAW / raw_filename
        if not raw_path.exists():
            continue
        reg_im = key_and_register(raw_path, char, pose_name=pose_name)
        if char == "uul":
            reg_im, g_log = match_uul_palette(reg_im, uul_idle, pose_name=pose_name)
            gains[pose_name] = g_log
        else:
            reg_im, g_log = match_zaff_palette(reg_im, zaff_idle)
            gains[pose_name] = g_log
        reg_im.save(PKG / f"{pose_name}.png", optimize=True)
        built_poses.append((pose_name, char, "idle", None))

    blink_meta = {}
    if (PKG / "uul-work.png").exists():
        blink_meta["uul-work-closed"] = build_clay_blink(
            PKG / "uul-work.png",
            PKG / "uul-work-closed.png",
            "uul",
        )
        built_poses.append(("uul-work-closed", "uul", "uul-work", Image.open(PKG / "uul-work.png").convert("RGBA")))

    blink_meta["uul-point-closed"] = build_clay_blink(
        HERE / "uul-point-despilled.png",
        PKG / "uul-point-closed.png",
        "uul",
    )
    built_poses.append(("uul-point-closed", "uul", "uul-point", uul_point_clean))

    blink_meta["zaff-think-closed"] = build_clay_blink(
        HERE / "zaff-think-despilled.png",
        PKG / "zaff-think-closed.png",
        "zaff",
    )
    built_poses.append(("zaff-think-closed", "zaff", "zaff-think", zaff_think_clean))

    # Canonical output order
    desired_order = [
        "uul-work",
        "uul-work-closed",
        "uul-point-mid",
        "uul-point-closed",
        "zaff-explain",
        "zaff-think-mid",
        "zaff-think-closed",
    ]
    pose_map = {p[0]: p for p in built_poses}
    ordered = [pose_map[k] for k in desired_order if k in pose_map]

    results = []
    sheet_entries = []
    for base_name, char, ref_label, parent_im in ordered:
        full_png = PKG / f"{base_name}.png"
        full_im = Image.open(full_png).convert("RGBA")
        ref_full = uul_idle if char == "uul" else zaff_idle
        compare_sheet_ref = parent_im if parent_im is not None else ref_full
        waist_y = REG.TARGETS[char]["waist"]

        for cut in (0, waist_y):
            sp_name = base_name if not cut else f"{base_name}-waist"
            png_p = PKG / f"{sp_name}.png"
            webp_p = PKG / f"{sp_name}.webp"
            if cut:
                full_im.crop((0, 0, full_im.width, cut)).save(png_p, optimize=True)
            q, sz, psnr = encode_webp(png_p, webp_p)
            res = audit_sprite(
                sp_name, full_im, ref_full, char, cut, webp_p, q, sz, psnr, blink_parent_full=parent_im
            )
            results.append(res)
            if not cut:
                sheet_entries.append((sp_name, ref_label, compare_sheet_ref, full_im))
            else:
                sheet_entries.append(
                    (
                        sp_name,
                        ref_label,
                        compare_sheet_ref.crop((0, 0, compare_sheet_ref.width, cut)),
                        full_im.crop((0, 0, full_im.width, cut)),
                    )
                )

    if sheet_entries:
        make_contact_sheet(sheet_entries, PKG / "contact-sheet.png")

    summary = {"gains": gains, "blink_meta": blink_meta, "results": results}
    (HERE / "audit-results.json").write_text(json.dumps(summary, indent=2))
    for r in results:
        de_fmt = {k: round(v, 2) if v is not None else None for k, v in r["dE"].items()}
        print(
            f"{r['sprite']:24s} | head={r['head']:.1f} (idle {r['head_err_idle']:.2f}%, chroma {r['chroma_head']:.1f}) | "
            f"dE={de_fmt} | bbox={r['bbox']} side={r['side_margin']} | pink={r['pink_png']}/{r['pink_webp']} | "
            f"cbcr={r['cbcr_std'][0]:.2f}/{r['cbcr_std'][1]:.2f} | q={r['q']} {r['bytes']}B {r['psnr']:.2f}dB | "
            f"IoU={r['iou']:.3f} | status={'PASS' if not r['failures'] else 'FAIL: ' + ', '.join(r['failures'])}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
