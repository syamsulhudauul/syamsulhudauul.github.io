package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"html/template"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"gopkg.in/yaml.v3"
)

// cvDownloadHref is set by renderCV for the case pages and the 404, which are rendered from templates/.
var cvDownloadHref string

const (
	cvCopyFile = "content/cv/copy.yaml"
	cvTmplDir  = "templates/cv"
)

// cvCopy mirrors content/cv/copy.yaml.
type cvCopy struct {
	CVApproved bool              `yaml:"cv_approved"`
	CVFile     string            `yaml:"cv_file"`
	Experience []cvRole          `yaml:"experience"`
	Education  []cvDegree        `yaml:"education"`
	Stack      []stackGroup      `yaml:"stack_groups"`
	ID         map[string]string `yaml:"id"`
	EN         map[string]string `yaml:"en"`
}

type stackGroup struct {
	Title string   `yaml:"title"`
	Items []string `yaml:"items"`
}

type cvRole struct {
	Title    string `yaml:"title"`
	Employer string `yaml:"employer"`
	Place    string `yaml:"place"`
	Start    string `yaml:"start"`
	End      string `yaml:"end"`
	Summary  string `yaml:"summary"`
}

type cvDegree struct {
	Degree      string `yaml:"degree"`
	Institution string `yaml:"institution"`
	Years       string `yaml:"years"`
}

// cvProof is one proof-strip item. Hidden items are held back until the owner clears them.
type cvProof struct {
	Value  string `yaml:"value"`
	Label  string `yaml:"label"`
	Hidden bool   `yaml:"hidden"`
}

// cvPage is the data the CV templates see: the shared page data plus the CV-only parts.
type cvPage struct {
	pageData
	Proof []cvProof
	// Experience and Education are empty until the owner supplies them; templates render them only then.
	Experience  []cvRole
	Education   []cvDegree
	StackGroups []stackGroup
	// Desk is the inlined desk base (room, desk and the two mascots); the props arrive later from desk-props.svg.
	Desk template.HTML
	// Hits are the invisible buttons over Uul and Zaff, as percentages of the stage.
	Hits []deskHit
	// PosesJSON and LinesJSON are inlined for mascot.js: the pose map and the speech and status lines.
	PosesJSON template.JS
	LinesJSON template.JS
	// CVHref is the Download CV target and CVHint its "PDF · 120 KB" label. Empty CVHref means the button is not rendered.
	CVHref string
	CVHint string
}

// renderCV renders the home page (dist/index.html) from content/cv/copy.yaml, content/site.yaml,
// content/work/*.md and templates/cv/*.html.
func renderCV(home pageData) error {
	var c cvCopy
	if err := readYAML(cvCopyFile, &c); err != nil {
		return err
	}
	site, err := loadSite()
	if err != nil {
		return err
	}
	if err := sameStack(site.Stack, c.Stack); err != nil {
		return fmt.Errorf("%s: %w", cvCopyFile, err)
	}
	var siteProof struct {
		Proof []cvProof `yaml:"proof"`
	}
	if err := readYAML(filepath.Join(contentDir, "site.yaml"), &siteProof); err != nil {
		return err
	}
	var proof []cvProof
	for _, p := range siteProof.Proof {
		if !p.Hidden {
			proof = append(proof, p)
		}
	}

	fm := template.FuncMap{
		"t": func(key string) (string, error) {
			v, ok := c.EN[key]
			if !ok {
				return "", fmt.Errorf("cv copy: en.%s is missing", key)
			}
			return v, nil
		},
		"mailto": func(ct Contact) string {
			if ct.Email == "" {
				return ""
			}
			return "mailto:" + ct.Email + "?subject=" + urlEncode(c.EN["mail.subject"])
		},
		"waLink": funcs()["waLink"],
		// first returns the first n case studies (the list is already sorted by order).
		"first": func(n int, ws []Work) []Work {
			if len(ws) > n {
				return ws[:n]
			}
			return ws
		},
	}
	tmpl, err := template.New("").Funcs(fm).ParseGlob(filepath.Join(cvTmplDir, "*.html"))
	if err != nil {
		return fmt.Errorf("parse cv templates: %w", err)
	}

	page := cvPage{pageData: home, Proof: proof, Experience: c.Experience, Education: c.Education, StackGroups: c.Stack}
	// The CV approval gate: no button until the owner approves and the approved file is in static/.
	if c.CVApproved && c.CVFile != "" {
		if fi, err := os.Stat(filepath.Join(staticDir, c.CVFile)); err == nil {
			page.CVHref = "/static/" + c.CVFile
			page.CVHint = fmt.Sprintf("PDF · %d KB", (fi.Size()+1023)/1024)
			cvDownloadHref = page.CVHref
		}
	}

	desk, err := deskScene()
	if err != nil {
		return err
	}
	page.Desk = desk
	if page.Hits, err = deskHits(c.EN); err != nil {
		return err
	}
	if page.PosesJSON, err = deskPosesJSON(); err != nil {
		return err
	}
	lines := map[string]string{}
	for key, v := range c.EN {
		if strings.HasPrefix(key, "uul.") || strings.HasPrefix(key, "zaff.") || strings.HasPrefix(key, "js.") {
			lines[key] = v
		}
	}
	lj, err := json.Marshal(lines)
	if err != nil {
		return err
	}
	page.LinesJSON = template.JS(lj)

	var buf bytes.Buffer
	if err := tmpl.ExecuteTemplate(&buf, "layout.html", page); err != nil {
		return fmt.Errorf("render cv home: %w", err)
	}
	return os.WriteFile(filepath.Join(outDir, "index.html"), buf.Bytes(), 0o644)
}

func readYAML(path string, v any) error {
	b, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	if err := yaml.Unmarshal(b, v); err != nil {
		return fmt.Errorf("%s: %w", path, err)
	}
	return nil
}

// sameStack fails unless the grouped stack holds exactly the items of site.yaml `stack`: the grouping
// is a layout decision, it must never add or drop a technology.
func sameStack(flat []string, groups []stackGroup) error {
	want := map[string]int{}
	for _, it := range flat {
		want[it]++
	}
	for _, g := range groups {
		for _, it := range g.Items {
			if want[it] == 0 {
				return fmt.Errorf("stack_groups has %q, which is not in site.yaml stack", it)
			}
			want[it]--
		}
	}
	for it, n := range want {
		if n > 0 {
			return fmt.Errorf("site.yaml stack item %q is in no stack group", it)
		}
	}
	return nil
}

const (
	deskBaseFile = "static/cv/scene/desk-base.svg"
	anchorsFile  = "static/cv/scene/anchors.json"
	posesFile    = "static/cv/mascot-poses.json"
)

// deskScene returns desk-base.svg for the hero. The props (monitor, shelf contents, phone, desk set) are a
// separate file, static/cv/scene/desk-props.svg, which desk.js fetches on idle and lays into the layers.
func deskScene() (template.HTML, error) {
	base, err := os.ReadFile(deskBaseFile)
	if err != nil {
		return "", err
	}
	return template.HTML(base), nil
}

type deskHit struct {
	Who, Label      string
	Left, Top, W, H string
}

// deskHits places one invisible button per mascot over the stage, from anchors.json.
func deskHits(en map[string]string) ([]deskHit, error) {
	b, err := os.ReadFile(anchorsFile)
	if err != nil {
		return nil, err
	}
	var a struct {
		ViewBox   []float64 `json:"viewBox"`
		UulStand  stand     `json:"uulStand"`
		ZaffStand stand     `json:"zaffStand"`
	}
	if err := json.Unmarshal(b, &a); err != nil || len(a.ViewBox) != 4 {
		return nil, fmt.Errorf("%s: %v", anchorsFile, err)
	}
	pct := func(v, of float64) string { return fmt.Sprintf("%.2f%%", v/of*100) }
	mk := func(who, label string, st stand) deskHit {
		return deskHit{Who: who, Label: label, Left: pct(st.Left, a.ViewBox[2]), Top: pct(st.Top, a.ViewBox[3]), W: pct(st.W, a.ViewBox[2]), H: pct(st.H, a.ViewBox[3])}
	}
	return []deskHit{mk("zaff", en["zaff.aria"], a.ZaffStand), mk("uul", en["uul.aria"], a.UulStand)}, nil
}

type stand struct{ X, Y, W, H, Left, Top float64 }

// deskPosesJSON inlines the pose map and prints the states still on a fallback (plan 8.3).
func deskPosesJSON() (template.JS, error) {
	b, err := os.ReadFile(posesFile)
	if err != nil {
		return "", err
	}
	var poses map[string]map[string]struct {
		Fallback bool `json:"fallback"`
	}
	raw := map[string]json.RawMessage{}
	if err := json.Unmarshal(b, &raw); err != nil {
		return "", fmt.Errorf("%s: %w", posesFile, err)
	}
	poses = map[string]map[string]struct {
		Fallback bool `json:"fallback"`
	}{}
	out := map[string]json.RawMessage{}
	var left []string
	for who, r := range raw {
		if strings.HasPrefix(who, "_") {
			continue
		}
		out[who] = r
		var states map[string]struct {
			Fallback bool `json:"fallback"`
		}
		if err := json.Unmarshal(r, &states); err != nil {
			return "", err
		}
		for st, d := range states {
			if d.Fallback {
				left = append(left, who+"."+st)
			}
		}
	}
	_ = poses
	sort.Strings(left)
	if len(left) == 0 {
		fmt.Println("cv mascot poses: every state uses a real pose")
	} else {
		fmt.Printf("cv mascot poses still on a fallback: %s\n", strings.Join(left, ", "))
	}
	j, err := json.Marshal(out)
	return template.JS(j), err
}
