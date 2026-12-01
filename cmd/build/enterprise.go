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

const (
	enterpriseCopyFile  = "content/bisnis/enterprise/copy.yaml"
	enterpriseTmplDir   = "templates/enterprise"
	enterprisePosesFile = "static/bisnis/enterprise/mascot-poses.json"
	enterpriseSceneSVG  = "static/bisnis/enterprise/scene/control-room.svg"
	enterpriseAnchors   = "static/bisnis/enterprise/scene/anchors.json"
)

// sceneAnchors is the part of scene/anchors.json (written by scripts/control-scene/build.mjs) the page needs:
// where each layer's leader ends and where its label sits, in viewBox units, for the assembled cabinet.
type sceneAnchors struct {
	ViewBox       [4]float64         `json:"viewBox"`
	ExplodeOffset map[string]float64 `json:"explodeOffset"`
	Layer         map[string]struct {
		Edge struct{ X, Y float64 } `json:"edge"`
	} `json:"layer"`
	Label map[string]struct{ X, Y float64 } `json:"label"`
}

// layerView is one layer chip with its leader, in the pulled-apart pose (tier N rises by explodeOffset[N]).
type layerView struct {
	N              int
	EdgeX, EdgeY   float64 // leader end, viewBox units
	LabelX, LabelY float64
	Left, Top      float64 // chip anchor, percent of the stage
}

// enterpriseCopy mirrors content/bisnis/enterprise/copy.yaml: one file, two language maps.
type enterpriseCopy struct {
	DefaultLang string `yaml:"default_lang"` // "en" or "id": the language written into the HTML
	Contact     struct {
		Email string `yaml:"email"`
	} `yaml:"contact"`
	// Proof lists real testimonials and metrics. Empty: the proof section is not rendered.
	Proof []proofEntry `yaml:"proof"`
	// Work lists engineering-work cards. Empty: the section is not rendered.
	Work []workEntry    `yaml:"work"`
	ID   map[string]any `yaml:"id"`
	EN   map[string]any `yaml:"en"`
}

type workEntry struct {
	TitleEN string   `yaml:"title_en"`
	TitleID string   `yaml:"title_id"`
	BodyEN  string   `yaml:"body_en"`
	BodyID  string   `yaml:"body_id"`
	Tags    []string `yaml:"tags"`
}

type enterprisePage struct {
	Lang      string
	Proof     []proofEntry
	Work      []workEntry
	PosesJSON template.JS
	IDJSON    template.JS
	ENJSON    template.JS
}

// renderEnterprise renders /bisnis/enterprise/ from content/bisnis/enterprise/copy.yaml and
// templates/enterprise/*.html. It is a sibling of renderBisnis on purpose: the two sites share only
// the small helpers (sameKeys, urlEncode), so a change to one cannot move the other's output.
func renderEnterprise() error {
	b, err := os.ReadFile(enterpriseCopyFile)
	if err != nil {
		return err
	}
	var c enterpriseCopy
	if err := yaml.Unmarshal(b, &c); err != nil {
		return fmt.Errorf("%s: %w", enterpriseCopyFile, err)
	}
	if err := sameKeys(c.ID, c.EN); err != nil {
		return fmt.Errorf("%s: %w", enterpriseCopyFile, err)
	}
	if c.DefaultLang != "en" && c.DefaultLang != "id" {
		return fmt.Errorf("%s: default_lang must be en or id, got %q", enterpriseCopyFile, c.DefaultLang)
	}
	shown := c.ID
	if c.DefaultLang == "en" {
		shown = c.EN
	}

	str := func(key string) (string, error) {
		v, ok := shown[key].(string)
		if !ok {
			return "", fmt.Errorf("enterprise copy: %s.%s is missing or not a string", c.DefaultLang, key)
		}
		return v, nil
	}
	fm := template.FuncMap{
		"t": str,
		// th is for the few strings that carry markup; they are author-controlled.
		"th": func(key string) (template.HTML, error) {
			s, err := str(key)
			return template.HTML(s), err
		},
		"seq": func(n int) []int {
			out := make([]int, n)
			for i := range out {
				out[i] = i + 1
			}
			return out
		},
		// scene inlines the cabinet drawing; the static composite shows it, the live page will fetch it instead.
		"scene": func() (template.HTML, error) {
			b, err := os.ReadFile(enterpriseSceneSVG)
			return template.HTML(b), err
		},
		// layers lists the five layer chips, tier 1 first, placed for the pulled-apart cabinet.
		"layers": func() ([]layerView, error) { return loadLayers() },
		"email":  func() string { return c.Contact.Email },
		// mailto builds the prefilled brief link (brief.subject, brief.body).
		"mailto": func() (template.URL, error) { return mailtoURL(c.Contact.Email, shown, "") },
		// mailtoFor is the same link for one service card: the subject names the service.
		"mailtoFor": func(titleKey string) (template.URL, error) { return mailtoURL(c.Contact.Email, shown, titleKey) },
	}
	tmpl, err := template.New("").Funcs(fm).ParseGlob(filepath.Join(enterpriseTmplDir, "*.html"))
	if err != nil {
		return fmt.Errorf("parse enterprise templates: %w", err)
	}

	reportEnterprisePoses()

	// json.Marshal escapes <, > and & as < etc., so the JSON is safe inside <script>.
	idJSON, err := json.Marshal(c.ID)
	if err != nil {
		return err
	}
	enJSON, err := json.Marshal(c.EN)
	if err != nil {
		return err
	}
	var buf bytes.Buffer
	page := enterprisePage{Lang: c.DefaultLang, PosesJSON: template.JS(posesJSON()), Proof: c.Proof, Work: c.Work, IDJSON: template.JS(idJSON), ENJSON: template.JS(enJSON)}
	if err := tmpl.ExecuteTemplate(&buf, "layout.html", page); err != nil {
		return fmt.Errorf("render enterprise: %w", err)
	}
	dst := filepath.Join(outDir, "bisnis", "enterprise", "index.html")
	if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
		return err
	}
	return os.WriteFile(dst, buf.Bytes(), 0o644)
}

func loadLayers() ([]layerView, error) {
	b, err := os.ReadFile(enterpriseAnchors)
	if err != nil {
		return nil, err
	}
	var a sceneAnchors
	if err := json.Unmarshal(b, &a); err != nil {
		return nil, fmt.Errorf("%s: %w", enterpriseAnchors, err)
	}
	var out []layerView
	for n := 1; n <= 5; n++ {
		key := fmt.Sprint(n)
		off := a.ExplodeOffset[key]
		v := layerView{N: n, EdgeX: a.Layer[key].Edge.X, EdgeY: a.Layer[key].Edge.Y - off, LabelX: a.Label[key].X, LabelY: a.Label[key].Y - off}
		v.Left = v.LabelX / a.ViewBox[2] * 100
		v.Top = v.LabelY / a.ViewBox[3] * 100
		out = append(out, v)
	}
	return out, nil
}

// mailtoURL builds a mailto: link from the copy maps. core.js rebuilds the same link when the language changes.
func mailtoURL(email string, text map[string]any, titleKey string) (template.URL, error) {
	subject, ok1 := text["brief.subject"].(string)
	body, ok2 := text["brief.body"].(string)
	if !ok1 || !ok2 {
		return "", fmt.Errorf("enterprise copy: brief.subject or brief.body is missing")
	}
	if titleKey != "" {
		tpl, _ := text["svc.link.subject"].(string)
		name, _ := text[titleKey].(string)
		subject = strings.ReplaceAll(tpl, "{name}", name)
	}
	return template.URL("mailto:" + email + "?subject=" + urlEncode(subject) + "&body=" + urlEncode(body)), nil
}

// posesJSON returns mascot-poses.json compacted for embedding in the page, or an empty object when it is missing.
func posesJSON() []byte {
	b, err := os.ReadFile(enterprisePosesFile)
	if err != nil {
		return []byte("{}")
	}
	var out bytes.Buffer
	if json.Compact(&out, b) != nil {
		return []byte("{}")
	}
	return out.Bytes()
}

// reportEnterprisePoses prints the Enterprise mascot states still on a stand-in (plan 7.3).
// Nothing fails: a missing or odd file only skips the report.
func reportEnterprisePoses() {
	b, err := os.ReadFile(enterprisePosesFile)
	if err != nil {
		return
	}
	var poses map[string]json.RawMessage
	if json.Unmarshal(b, &poses) != nil {
		return
	}
	var left []string
	for who, raw := range poses {
		if strings.HasPrefix(who, "_") {
			continue
		}
		var states map[string]struct {
			Fallback bool `json:"fallback"`
		}
		if json.Unmarshal(raw, &states) != nil {
			continue
		}
		for state, def := range states {
			if def.Fallback {
				left = append(left, who+"."+state)
			}
		}
	}
	sort.Strings(left)
	if len(left) == 0 {
		fmt.Println("enterprise mascot poses: every state uses a real pose")
		return
	}
	fmt.Printf("enterprise mascot poses still on a fallback: %s\n", strings.Join(left, ", "))
}
