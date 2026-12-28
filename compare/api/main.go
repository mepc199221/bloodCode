// La misma función que /history del rastreador, con Go, chi y SQLite sin CGO.
package main

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"path/filepath"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	_ "modernc.org/sqlite"
)

type seen struct {
	URL, Title, SeenAt string
	Cents              int64
}

// Change es el último cambio de precio de un producto.
type Change struct {
	URL    string `json:"url"`
	Title  string `json:"title"`
	Before int64  `json:"before_cents"`
	Now    int64  `json:"now_cents"`
	SeenAt string `json:"seen_at"`
}

// changesOf recibe filas ordenadas por producto y antigüedad.
func changesOf(rows []seen) []Change {
	out := []Change{}
	for i := 1; i < len(rows); i++ {
		same := func(a, b seen) bool { return a.URL == b.URL && a.Title == b.Title }
		last := i+1 == len(rows) || !same(rows[i], rows[i+1])
		if last && same(rows[i-1], rows[i]) {
			out = append(out, Change{rows[i].URL, rows[i].Title, rows[i-1].Cents, rows[i].Cents, rows[i].SeenAt})
		}
	}
	return out
}

func readChanges(path string) ([]Change, error) {
	if _, err := os.Stat(path); os.IsNotExist(err) {
		return []Change{}, nil
	}
	// Blood usa el modo WAL, que necesita escribir junto a la base. Se lee una copia
	// para que la carpeta del rastreador siga montada en solo lectura.
	dir, err := os.MkdirTemp("", "history")
	if err != nil {
		return nil, err
	}
	defer os.RemoveAll(dir)
	copied := filepath.Join(dir, "history.db")
	for _, suffix := range []string{"", "-wal"} {
		data, err := os.ReadFile(path + suffix)
		if os.IsNotExist(err) && suffix != "" {
			continue
		}
		if err != nil {
			return nil, err
		}
		if err := os.WriteFile(copied+suffix, data, 0o600); err != nil {
			return nil, err
		}
	}
	db, err := sql.Open("sqlite", copied)
	if err != nil {
		return nil, err
	}
	defer db.Close()
	rows, err := db.Query("SELECT url, title, cents, seen_at FROM price_history ORDER BY url, title, id")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var all []seen
	for rows.Next() {
		var s seen
		if err := rows.Scan(&s.URL, &s.Title, &s.Cents, &s.SeenAt); err != nil {
			return nil, err
		}
		all = append(all, s)
	}
	return changesOf(all), rows.Err()
}

func router(dbPath, static string) http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.Logger, middleware.Recoverer)
	r.Get("/api/changes", func(w http.ResponseWriter, _ *http.Request) {
		changes, err := readChanges(dbPath)
		if err != nil {
			log.Print(err)
			http.Error(w, "No se pudo leer el historial.", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_ = json.NewEncoder(w).Encode(changes)
	})
	r.Handle("/*", http.FileServer(http.Dir(static)))
	return r
}

func main() {
	log.Print("Comparación en el puerto 8083")
	log.Fatal(http.ListenAndServe(":8083", router("/data/history.db", "/web")))
}
