package main

import "testing"

func TestChangesOf(t *testing.T) {
	rows := []seen{{"u", "A", "1", 1250}, {"u", "A", "2", 1300}, {"u", "A", "3", 1375}, {"u", "B", "1", 900}}
	got := changesOf(rows)
	if len(got) != 1 || got[0].Before != 1300 || got[0].Now != 1375 {
		t.Fatalf("cambios inesperados: %+v", got)
	}
}
