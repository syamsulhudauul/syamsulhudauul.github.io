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
	bisnisCopyFile = "content/bisnis/copy.yaml"
	bisnisTmplDir  = "templates/bisnis"
)

// bisnisCopy mirrors content/bisnis/copy.yaml: one file, Indonesian and English maps.
type bisnisCopy struct {
	Contact struct {
		WhatsApp string `yaml:"whatsapp"`
	} `yaml:"contact"`
	// Proof lists real testimonials and metrics. Empty today: the proof section renders only when it is not.
	Proof []proofEntry   `yaml:"proof"`
	ID    map[string]any `yaml:"id"`
	EN    map[string]any `yaml:"en"`
}

type proofEntry struct {
	Type    string `yaml:"type"` // "testimonial" or "metric"
	QuoteID string `yaml:"quote_id"`
	QuoteEN string `yaml:"quote_en"`
	Value   string `yaml:"value"`
	LabelID string `yaml:"label_id"`
	LabelEN string `yaml:"label_en"`
	Who     string `yaml:"who"`
}

type bisnisPage struct {
	Proof  []proofEntry
	IDJSON template.JS
	ENJSON template.JS
}

// renderBisnis renders the UMKM page (/bisnis/) from content/bisnis/copy.yaml and
// templates/bisnis/*.html. Indonesian is written into the HTML; both languages are also
// embedded as JSON so the toggle can swap without a network request.
func renderBisnis() error {
	b, err := os.ReadFile(bisnisCopyFile)
	if err != nil {
		return err
	}
	var c bisnisCopy
	if err := yaml.Unmarshal(b, &c); err != nil {
		return fmt.Errorf("%s: %w", bisnisCopyFile, err)
	}
	if err := sameKeys(c.ID, c.EN); err != nil {
		return fmt.Errorf("%s: %w", bisnisCopyFile, err)
	}

	str := func(key string) (string, error) {
		v, ok := c.ID[key].(string)
		if !ok {
			return "", fmt.Errorf("bisnis copy: id.%s is missing or not a string", key)
		}
		return v, nil
	}
	waBase := "https://wa.me/" + c.Contact.WhatsApp
	fm := template.FuncMap{
		"t": str,
		// th is for the few strings that carry markup (<span>, <strong>); they are author-controlled.
		"th": func(key string) (template.HTML, error) {
			s, err := str(key)
			return template.HTML(s), err
		},
		"flows": func() [][]string {
			var out [][]string
			rows, _ := c.ID["flows"].([]any)
			for _, r := range rows {
				var row []string
				cells, _ := r.([]any)
				for _, cell := range cells {
					row = append(row, fmt.Sprint(cell))
				}
				out = append(out, row)
			}
			return out
		},
		"waBase": func() string { return waBase },
		// waURLFor builds the WhatsApp link with the prefilled text stored under one copy key.
		"waURLFor": func(key string) (string, error) {
			t, err := str(key)
			return waBase + "?text=" + urlEncode(t), err
		},
		"waURL": func() (string, error) {
			s, err := str("waText")
			return waBase + "?text=" + urlEncode(s), err
		},
	}
	tmpl, err := template.New("").Funcs(fm).ParseGlob(filepath.Join(bisnisTmplDir, "*.html"))
	if err != nil {
		return fmt.Errorf("parse bisnis templates: %w", err)
	}

	reportFallbackPoses()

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
	if err := tmpl.ExecuteTemplate(&buf, "layout.html", bisnisPage{Proof: c.Proof, IDJSON: template.JS(idJSON), ENJSON: template.JS(enJSON)}); err != nil {
		return fmt.Errorf("render bisnis: %w", err)
	}
	dst := filepath.Join(outDir, "bisnis", "index.html")
	if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
		return err
	}
	return os.WriteFile(dst, buf.Bytes(), 0o644)
}

// sameKeys fails when one language has a key the other lacks.
func sameKeys(a, b map[string]any) error {
	var missing []string
	for k := range a {
		if _, ok := b[k]; !ok {
			missing = append(missing, "en."+k)
		}
	}
	for k := range b {
		if _, ok := a[k]; !ok {
			missing = append(missing, "id."+k)
		}
	}
	if len(missing) > 0 {
		sort.Strings(missing)
		return fmt.Errorf("id and en keys differ, missing: %v", missing)
	}
	return nil
}

// reportFallbackPoses prints the mascot states still standing in for a real pose (plan 7.3), so the
// owner can see what is outstanding. Nothing fails: a missing or odd file only skips the report.
func reportFallbackPoses() {
	b, err := os.ReadFile("static/bisnis/mascot-poses.json")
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
		fmt.Println("mascot poses: every state uses a real pose (none on fallback)")
		return
	}
	fmt.Printf("mascot poses still on a fallback: %s\n", strings.Join(left, ", "))
}
