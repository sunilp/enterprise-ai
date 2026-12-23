#!/usr/bin/env python3
"""
Take the letter shapes the sharing pictures need out of Marcellus and save them as JSON.

The picture library cannot load a font from a file on every machine, so build.js draws the
letters as shapes instead. Run again only if the font or the set of characters changes:

    pip install fonttools
    python3 scripts/make-outlines.py path/to/Marcellus-Regular.ttf

The font is under the SIL Open Font License, see fonts/OFL-marcellus.txt.
"""
import json
import pathlib
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

CHARS = ''.join(map(chr, range(0x20, 0x7f))) + ''.join(map(chr, range(0xa1, 0x100))) + '‘’“”–…•'


def kerning(font, names):
    """Pairs that sit closer or further apart than their widths say."""
    pairs = {}
    gpos = font['GPOS'].table
    lookups = {i for f in gpos.FeatureList.FeatureRecord if f.FeatureTag == 'kern' for i in f.Feature.LookupListIndex}
    for index in sorted(lookups):
        for sub in gpos.LookupList.Lookup[index].SubTable:
            sub = getattr(sub, 'ExtSubTable', sub)
            if sub.LookupType != 2:
                continue
            for first in sub.Coverage.glyphs:
                if first not in names:
                    continue
                if sub.Format == 1:
                    records = sub.PairSet[sub.Coverage.glyphs.index(first)].PairValueRecord
                    found = {r.SecondGlyph: r.Value1 for r in records}
                else:
                    row = sub.Class1Record[sub.ClassDef1.classDefs.get(first, 0)].Class2Record
                    found = {g: row[sub.ClassDef2.classDefs.get(g, 0)].Value1 for g in names}
                for second, value in found.items():
                    move = getattr(value, 'XAdvance', 0) if value else 0
                    if second in names and move:
                        pairs.setdefault(names[first] + names[second], move)
    return pairs


def main(source):
    font = TTFont(source)
    cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
    letters, names = {}, {}
    for char in CHARS:
        name = cmap.get(ord(char))
        if not name:
            continue
        pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
        glyphs[name].draw(pen)
        letters[char] = [round(glyphs[name].width), pen.getCommands()]
        names.setdefault(name, char)
    out = {'unitsPerEm': font['head'].unitsPerEm, 'letters': letters, 'kerning': kerning(font, names)}
    target = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'marcellus-outlines.json'
    target.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(f"{len(letters)} letters, {len(out['kerning'])} pairs, {target.stat().st_size // 1024} KB")


if __name__ == '__main__':
    main(sys.argv[1])
