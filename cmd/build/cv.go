package main

import (
	"bytes"
	"fmt"
	"html/template"
	"os"
	"path/filepath"
	"regexp"
	"strings"

	"gopkg.in/yaml.v3"
)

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
	// Desk is the inlined desk illustration: the base scene with the props laid into its layers (static composite).
	Desk template.HTML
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
		}
	}

	desk, err := deskScene()
	if err != nil {
		return err
	}
	page.Desk = desk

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
	deskBaseFile  = "static/cv/scene/desk-base.svg"
	deskPropsFile = "static/cv/scene/desk-props.svg"
)

var propsGroups = regexp.MustCompile(`(?s)<g data-layer="back">(.*)</g><g data-layer="front">(.*)</g></svg>\s*$`)

// deskScene returns desk-base.svg with desk-props.svg laid into its back and front layers. The static
// composite of build step 4 has no motion, so the props are inlined; a later step loads them on idle.
// Both files come from scripts/desk-scene/build.mjs, which solved one painter's order for the two.
func deskScene() (template.HTML, error) {
	base, err := os.ReadFile(deskBaseFile)
	if err != nil {
		return "", err
	}
	props, err := os.ReadFile(deskPropsFile)
	if err != nil {
		return "", err
	}
	m := propsGroups.FindSubmatch(props)
	if m == nil {
		return "", fmt.Errorf("%s: no back and front groups", deskPropsFile)
	}
	svg := string(base)
	const mascots = `</g><g data-layer="mascots">`
	const frontEnd = `</g></g></svg>`
	if strings.Count(svg, mascots) != 1 || !strings.HasSuffix(svg, frontEnd) {
		return "", fmt.Errorf("%s: layer markers not found", deskBaseFile)
	}
	svg = strings.Replace(svg, mascots, string(m[1])+mascots, 1)
	svg = svg[:len(svg)-len(frontEnd)] + string(m[2]) + frontEnd
	return template.HTML(svg), nil
}
