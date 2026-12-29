# uv run --with osmium python scripts/extract.py turkey.osm.pbf > local.json
import osmium as o,json,sys
f=sys.argv[1]
rels=[]
for r in o.FileProcessor(f,o.osm.RELATION).with_filter(o.filter.TagFilter(('boundary','administrative'))):
 if r.tags.get('admin_level') in ('4','6','8','9','10'):
  rels.append((r.id,dict(r.tags),[(m.ref,m.role) for m in r.members if m.type=='w']))
ways={}
nodes=[]
def inside(x,y):return 31.95<x<33.3 and 40.68<y<41.7
for n in o.FileProcessor(f,o.osm.NODE).with_filter(o.filter.KeyFilter('amenity','place','highway','office','name')):
 if inside(n.lon,n.lat):nodes.append(dict(type='node',id=n.id,tags=dict(n.tags),lon=n.lon,lat=n.lat))
print(len(nodes),file=sys.stderr)
for w in o.FileProcessor(f).with_locations('sparse_mem_array').with_filter(o.filter.EntityFilter(o.osm.WAY)):
 if len(w.nodes) and w.nodes[0].location.valid() and inside(w.nodes[0].lon,w.nodes[0].lat):
  ways[w.id]=dict(type='way',id=w.id,tags=dict(w.tags),nodes=[n.ref for n in w.nodes],geometry=[dict(lon=n.lon,lat=n.lat) for n in w.nodes])
for i,t,ms in rels:
 if ms and all(j in ways for j,_ in ms):
  nodes.append(dict(type='relation',id=i,tags=t,members=[dict(type='way',ref=j,role=a,geometry=ways[j]['geometry']) for j,a in ms]))
for w in ways.values():
 t=w['tags']
 if t.get('amenity') or t.get('office') or t.get('name') or t.get('highway') in ['primary','secondary','tertiary','trunk','motorway','residential'] or t.get('waterway') or t.get('railway') or t.get('landuse') or t.get('leisure'):nodes.append(w)
json.dump(dict(elements=nodes),sys.stdout)
