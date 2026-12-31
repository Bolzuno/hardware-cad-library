// Bolzuno shelf layout in mm. For visualization only.
// Do not use for fabrication, installation or load calculations.
// t and z are example dimensions. No brace or hole pattern.
w = 150;
h = 150;
z = 30;
t = 4;
assert(t > 0 && t < min(w,h));
assert(w > 0 && h > 0 && z > 0);
linear_extrude(height = z)
    polygon(points = [[0,0],[t,0],[t,h-t],[w,h-t],[w,h],[0,h]]);
