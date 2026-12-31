// Bolzuno closet layout in mm. For visualization only.
// Do not use for fabrication, installation or load calculations.
// z is an example breadth. Bounding volume only.
w = 309;
h = 248;
z = 30;
assert(w > 0 && h > 0 && z > 0);
linear_extrude(height = z)
    polygon(points = [[0,0],[w,0],[w,h],[0,h]]);
