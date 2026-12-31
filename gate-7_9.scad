// Bolzuno gate layout in mm. For visualization only.
// Do not use for fabrication, installation or load calculations.
// Triangular approximation only. No holes or bends.
w = 200.66;
h = 200.66;
z = 3;
assert(w > 0 && h > 0 && z > 0);
linear_extrude(height = z)
    polygon(points = [[0,0],[w,0],[0,h]]);
