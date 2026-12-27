"""Builds the lab: one page, lab/index.html, from lab/src and lab/data.

    python3 lab/build.py
"""
from pathlib import Path

HERE = Path(__file__).parent
# state reads the saved letters at once, and checks them with what edit defines
SCRIPTS = ["formula", "engine", "structure", "edit", "table", "state", "draw", "marks", "lines", "panels", "motion", "hand", "compare", "drawer", "axes", "input"]


def build() -> str:
    src = HERE / "src"
    # a "<" inside the data can never end the script it sits in
    data = {k: (HERE / "data" / f"{k}.json").read_text().strip().replace("<", "\\u003c") for k in ("letters", "sketches")}
    page = (src / "page.html").read_text()
    page = page.replace("/*CSS*/", (src / "style.css").read_text())
    page = page.replace("/*JS*/", "\n".join((src / f"{name}.js").read_text() for name in SCRIPTS))
    return page.replace("/*DATA*/", data["letters"]).replace("/*SKETCH*/", data["sketches"])


if __name__ == "__main__":
    page = build()
    (HERE / "index.html").write_text(page)
    print(len(page), "characters")
