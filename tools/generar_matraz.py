# Genera un matraz Erlenmeyer como superficie de revolucion (torno) y lo guarda en formato OBJ
import math, sys
perfil = [(0.0,0.0),(0.30,0.0),(0.32,0.02),(0.30,0.12),(0.22,0.32),(0.10,0.50),(0.075,0.56),(0.075,0.78),(0.09,0.80)]
N = 32
v, vn, f = [], [], []
# normales aproximadas por diferencia en el perfil
def normal2d(i):
    a = perfil[max(i-1,0)]; b = perfil[min(i+1,len(perfil)-1)]
    dx, dy = b[0]-a[0], b[1]-a[1]
    nx, ny = dy, -dx
    l = math.hypot(nx, ny) or 1
    return nx/l, ny/l
for i,(r,y) in enumerate(perfil):
    nx, ny = normal2d(i)
    for j in range(N):
        t = 2*math.pi*j/N
        v.append((r*math.cos(t), y, r*math.sin(t)))
        vn.append((nx*math.cos(t), ny, nx*math.sin(t)))
for i in range(len(perfil)-1):
    for j in range(N):
        a = i*N + j; b = i*N + (j+1)%N; c = (i+1)*N + (j+1)%N; d = (i+1)*N + j
        f.append((a,d,c)); f.append((a,c,b))
with open(sys.argv[1],'w') as out:
    out.write('# Matraz Erlenmeyer generado por torno (PC4 Computacion Grafica UNI)\n')
    out.write('o matraz\n')
    for p in v: out.write('v %.4f %.4f %.4f\n' % p)
    for n in vn: out.write('vn %.4f %.4f %.4f\n' % n)
    for (a,b,c) in f: out.write('f %d//%d %d//%d %d//%d\n' % (a+1,a+1,b+1,b+1,c+1,c+1))
print(len(v),'vertices',len(f),'caras')
