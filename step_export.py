"""Regenerate STEP reference solids and check round trips. Python 3.12, cadquery-ocp-novtk 8.0.1.2."""
import csv
import math
import re
from pathlib import Path

from OCP.Bnd import Bnd_Box
from OCP.BRepBndLib import BRepBndLib
from OCP.BRepBuilderAPI import BRepBuilderAPI_MakeFace, BRepBuilderAPI_MakePolygon
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.BRepGProp import BRepGProp
from OCP.BRepPrimAPI import BRepPrimAPI_MakePrism
from OCP.GProp import GProp_GProps
from OCP.IFSelect import IFSelect_RetDone
from OCP.STEPControl import STEPControl_AsIs, STEPControl_Reader, STEPControl_Writer
from OCP.gp import gp_Pnt, gp_Vec

BASE = Path(__file__).resolve().parent


def build(row):
    """Simple sections only. The rectangle represents reserved space in the side view."""
    name = row["id"]
    if not re.fullmatch(r"[a-z0-9_-]+", name):
        raise ValueError("Invalid reference ID")
    w, h, z = (float(row[k + "_mm"]) for k in ("width", "height", "z"))
    if not all(0.1 <= v <= 10000 for v in (w, h, z)):
        raise ValueError("Unexpected dimensions")
    if row["family"] == "shelf":
        t = float(row["example_wall_mm"])
        if not 0 < t < min(w, h):
            raise ValueError("Invalid illustrative wall")
        xy = [(0, 0), (t, 0), (t, h-t), (w, h-t), (w, h), (0, h)]
        area = t * (h + w - t)
    elif row["family"] == "gate":
        xy = [(0, 0), (w, 0), (0, h)]
        area = w * h / 2
    elif row["family"] == "closet":
        xy = [(0, 0), (w, 0), (w, h), (0, h)]
        area = w * h
    else:
        raise ValueError("Unknown layout")
    polygon = BRepBuilderAPI_MakePolygon()
    for x, y in xy:
        polygon.Add(gp_Pnt(x, y, 0))
    polygon.Close()
    face = BRepBuilderAPI_MakeFace(polygon.Wire()).Face()
    solid = BRepPrimAPI_MakePrism(face, gp_Vec(0, 0, z)).Shape()
    file = BASE / (name + ".step")
    writer = STEPControl_Writer()
    if writer.Transfer(solid, STEPControl_AsIs) != IFSelect_RetDone:
        raise RuntimeError("Could not transfer solid")
    if writer.Write(str(file)) != IFSelect_RetDone:
        raise RuntimeError("Could not write STEP")
    # Keep local machine and author identifiers out of distributed exchange files.
    content = file.read_text(encoding="ascii")
    content = re.sub(r"FILE_NAME\(.*?\);",
        f"FILE_NAME('{name}.step','2026-12-31T00:00:00',('Bolzuno'),('Bolzuno'),"
        "'Open CASCADE','Layout reference','');", content, count=1, flags=re.S)
    content = re.sub(r"FILE_DESCRIPTION\(.*?\);",
        "FILE_DESCRIPTION(('Layout reference only. No fabrication or load data.'),'2;1');",
        content, count=1, flags=re.S)
    file.write_text(content, encoding="ascii", newline="\n")
    reader = STEPControl_Reader()
    if reader.ReadFile(str(file)) != IFSelect_RetDone or reader.TransferRoots() != 1:
        raise RuntimeError("STEP round trip failed")
    shape = reader.OneShape()
    assert BRepCheck_Analyzer(shape).IsValid()
    box = Bnd_Box()
    BRepBndLib.AddOptimal_s(shape, box)
    low, high = box.CornerMin(), box.CornerMax()
    extents = (low.X(), low.Y(), low.Z(), high.X(), high.Y(), high.Z())
    assert all(abs(a-b) < 1e-5 for a,b in zip(extents, (0,0,0,w,h,z)))
    props = GProp_GProps()
    BRepGProp.VolumeProperties_s(shape, props)
    assert math.isclose(props.Mass(), area*z, rel_tol=1e-7)
    print(f"{name} checked {w:g} x {h:g} x {z:g} mm")


if __name__ == "__main__":
    with (BASE / "catalog.csv").open(encoding="utf-8", newline="") as catalog:
        for item in csv.DictReader(catalog):
            build(item)
