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
)

// enterpriseCopy mirrors content/bisnis/enterprise/copy.yaml: one file, two language maps.
type enterpriseCopy struct {
	DefaultLang string `yaml:"default_lang"` // "en" or "id": the language written into the HTML
	Contact     struct {
		Email string `yaml:"email"`
	} `yaml:"contact"`
	// Proof lists real testimonials and metrics. Empty: the proof section is not rendered.
	Proof []proofEntry   `yaml:"proof"`
	ID    map[string]any `yaml:"id"`
	EN    map[string]any `yaml:"en"`
}

type enterprisePage struct {
	Lang   string
	Proof  []proofEntry
	IDJSON template.JS
	ENJSON template.JS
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
		"list": func(key string) []string {
			rows, _ := shown[key].([]any)
			out := make([]string, 0, len(rows))
			for _, r := range rows {
				out = append(out, fmt.Sprint(r))
			}
			return out
		},
		"email": func() string { return c.Contact.Email },
		// mailto builds the prefilled brief link from two copy keys (subject, body).
		"mailto": func(subjectKey, bodyKey string) (template.URL, error) {
			subject, err := str(subjectKey)
			if err != nil {
				return "", err
			}
			body, err := str(bodyKey)
			if err != nil {
				return "", err
			}
			return template.URL("mailto:" + c.Contact.Email + "?subject=" + urlEncode(subject) + "&body=" + urlEncode(body)), nil
		},
		"plainMailto": func() template.URL { return template.URL("mailto:" + c.Contact.Email) },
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
	page := enterprisePage{Lang: c.DefaultLang, Proof: c.Proof, IDJSON: template.JS(idJSON), ENJSON: template.JS(enJSON)}
	if err := tmpl.ExecuteTemplate(&buf, "layout.html", page); err != nil {
		return fmt.Errorf("render enterprise: %w", err)
	}
	dst := filepath.Join(outDir, "bisnis", "enterprise", "index.html")
	if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
		return err
	}
	return os.WriteFile(dst, buf.Bytes(), 0o644)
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
