import json,sys,os,urllib.request,concurrent.futures as cf,zipfile,io
UA={'User-Agent':'asset-fetch/1.0'}
def get(u,p):
    if os.path.exists(p) and os.path.getsize(p)>0:return p
    os.makedirs(os.path.dirname(p),exist_ok=True)
    b=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=50).read();open(p,'wb').write(b);return p
def model(k,res='1k'):
    j=json.load(open(get(f'https://api.polyhaven.com/files/{k}',f'ph/{k}/files.json')))
    g=j['gltf'][res]['gltf'];J=[(g['url'],f'ph/{k}/{k}.gltf')]+[(v['url'],f'ph/{k}/{p}') for p,v in g['include'].items()];return J
def tex(k,res='1k'):
    j=json.load(open(get(f'https://api.polyhaven.com/files/{k}',f'ph/t_{k}/files.json')));o=[]
    for m,n in(('Diffuse','d'),('nor_gl','n'),('Rough','r'),('AO','a')):
        if m in j and res in j[m]:o.append((j[m][res]['jpg']['url'],f'ph/t_{k}/{n}.jpg'))
    return o
def acg(k):
    p=f'acg/{k}'
    if not os.path.isdir(p):
        b=urllib.request.urlopen(urllib.request.Request(f'https://ambientcg.com/get?file={k}_1K-JPG.zip',headers=UA),timeout=55).read();zipfile.ZipFile(io.BytesIO(b)).extractall(p)
    return k
if __name__=='__main__':
    kind,L=sys.argv[1],sys.argv[2:]
    with cf.ThreadPoolExecutor(10) as ex:
        if kind=='acg':
            for f in [ex.submit(acg,k) for k in L]:
                try:print(f.result(),end=' ')
                except Exception as e:print('LOI',e)
        else:
            J=[]
            for f in [ex.submit(model if kind=='m' else tex,k) for k in L]:
                try:J+=f.result()
                except Exception as e:print('LOI',e)
            for f in [ex.submit(get,*j) for j in J]:
                try:f.result()
                except Exception as e:print('LOI',e)
            print(len(J),'tep')
