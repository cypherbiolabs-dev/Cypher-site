import csv, re, sys, collections
src = open(sys.argv[1]).read()
rows = re.findall(r'\{ label: "([^"]+)", content: "([^"]+)", file: "([^"]+)" \}', src)
assert len(rows) == 50, len(rows)

DISPLAY = {  # cleaner display names; image matching is case/punctuation-insensitive
  "ACETIC ACID": "Acetic Acid", "RECONSTITUTION SOLUTION": "Reconstitution Solution",
  "GLUTATHIONE": "Glutathione", "ELORALINTIDE": "Eloralintide", "KISSPEPTIN-10": "Kisspeptin-10",
  "MELANOTAN I": "Melanotan I", "MELANOTAN II": "Melanotan II", "OXYTOCIN": "Oxytocin",
  "SELANK": "Selank", "SEMAX": "Semax", "SERMORELIN": "Sermorelin", "TESAMORELIN": "Tesamorelin",
  "THYMOSIN ALPHA-1": "Thymosin Alpha-1", "WOLVERINE": "Wolverine", "GLOW BLEND": "GLOW Blend",
  "KLOW BLEND": "KLOW Blend", "BPC/KPV BLEND": "BPC/KPV Blend", "TESA/IPA BLEND": "TESA/IPA Blend",
}
def category(label):
    u = label.upper()
    if "BLEND" in u or u == "WOLVERINE": return "Blends", "Research blend"
    if u in ("ACETIC ACID", "RECONSTITUTION SOLUTION"): return "Reagents", "Laboratory reagent"
    if u in ("NAD+", "5-AMINO-1-MQ"): return "Non-peptide", "Research compound"
    return "Peptides", "Research peptide"
def sku_part(s):
    s = s.upper().replace("+", "PLUS").replace("/", "-").replace(" ", "-")
    s = re.sub(r"[^A-Z0-9-]", "", s); return re.sub(r"-+", "-", s).strip("-")

groups = collections.OrderedDict()
for label, content, f in rows: groups.setdefault(label, []).append((content, f))

cols = ["Type","SKU","Name","Published","Visibility in catalog","Short description","Description","Tax status",
        "In stock?","Stock","Regular price","Categories","Parent",
        "Attribute 1 name","Attribute 1 value(s)","Attribute 1 visible","Attribute 1 global",
        "Meta: cbl_descriptor","Meta: cbl_aliases","Meta: cbl_vial_image","Meta: cbl_pack_count"]
out = []; skus = set()
for label, sizes in groups.items():
    name = DISPLAY.get(label, label); cat, desc = category(label)
    psku = "CBL-" + sku_part(label)
    out.append({"Type":"variable","SKU":psku,"Name":name,"Published":"0","Visibility in catalog":"visible",
        "Tax status":"taxable","Categories":cat,"Attribute 1 name":"Size",
        "Attribute 1 value(s)":", ".join(c for c,_ in sizes),"Attribute 1 visible":"1","Attribute 1 global":"0",
        "Meta: cbl_descriptor":desc,"Meta: cbl_aliases":"" if name.upper()==label.upper() else label})
    skus.add(psku)
    for content, f in sizes:
        vsku = f"{psku}-{sku_part(content.replace(' ', ''))}"
        assert vsku not in skus; skus.add(vsku)
        out.append({"Type":"variation","SKU":vsku,"Name":f"{name} - {content}","Published":"1","Tax status":"taxable",
            "In stock?":"0","Parent":psku,"Attribute 1 name":"Size","Attribute 1 value(s)":content,
            "Attribute 1 visible":"1","Attribute 1 global":"0","Meta: cbl_vial_image":f,"Meta: cbl_pack_count":"1"})
with open(sys.argv[2], "w", newline="", encoding="utf-8-sig") as fh:
    w = csv.DictWriter(fh, fieldnames=cols); w.writeheader(); w.writerows(out)
print(f"products={len(groups)} variations={len(rows)} rows={len(out)}")
