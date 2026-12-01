import json, urllib.request, urllib.parse, xml.etree.ElementTree as ET, datetime, pathlib, concurrent.futures
queries=[("lng","international LNG market when:3d","en-US","US","US:en",1),("oilgas","international oil gas industry when:3d","en-US","US","US:en",1),("china-russia","Россия Китай сотрудничество when:3d","ru","RU","RU:ru",1),("china-kazakhstan","Казахстан Китай сотрудничество when:3d","ru","RU","RU:ru",1),("ai","AI models releases research OpenAI Anthropic Google when:3d","en-US","US","US:en",1),("gadgets","smartphones laptops tablets new devices when:3d","en-US","US","US:en",1),("tips","ChatGPT AI productivity tips OR macOS Windows Android how to when:7d","en-US","US","US:en",1)]
try:
    from googlenewsdecoder import gnewsdecoder
except ImportError:
    gnewsdecoder = None
import time
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser

class ExcerptParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts=[]
    def handle_data(self,data):
        self.parts.append(data)

def excerpt(item,title,source):
    parser=ExcerptParser()
    parser.feed(item.findtext('description',''))
    value=' '.join(' '.join(parser.parts).split())
    name=source.text if source is not None else ''
    clean=value.replace(title,'',1).strip(' -–—') if value.startswith(title) else value
    if name and clean.endswith(name): clean=clean[:-len(name)].strip(' -–—')
    if len(clean)<35 or clean in title: return ''
    return ' '.join(clean.split()[:25])


def fetch(q):
    cat,term,hl,gl,ceid,count=q
    url="https://news.google.com/rss/search?"+urllib.parse.urlencode(dict(q=term,hl=hl,gl=gl,ceid=ceid))
    req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req,timeout=20) as r: root=ET.fromstring(r.read())
            break
        except Exception as e:
            print(cat, str(e), flush=True)
            if attempt == 2: return []
            time.sleep(2**attempt)
    out=[]
    def stamp(item):
        try: return parsedate_to_datetime(item.findtext("pubDate","")).timestamp()
        except Exception: return 0
    for item in sorted(root.findall("./channel/item"),key=stamp,reverse=True):
        title=item.findtext("title","")
        link=item.findtext("link","")
        source=item.find("source")
        if not title or not link.startswith("https://"): continue
        try:
            decoded=gnewsdecoder(link, interval=0) if gnewsdecoder else {}
            direct=decoded.get("decoded_url","") if decoded.get("status") else ""
            if direct.startswith("https://") and urllib.parse.urlparse(direct).hostname not in ("news.google.com","www.google.com","google.com"):
                link=direct
        except Exception:
            pass
        image=""
        for child in item.iter():
            if child.tag.endswith("}thumbnail") or child.tag.endswith("}content"):
                u=child.get("url","")
                if u.startswith("https://"): image=u;break
        out.append(dict(category=cat,title=title,url=link,source=source.text if source is not None else "",published=item.findtext("pubDate",""),image=image,excerpt=excerpt(item,title,source)))
        if len(out)>=8:break
    return out
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    groups=list(pool.map(fetch,queries))
items=[x for group in groups for x in group]
old = {}
try:
    old = {x["category"]:x for x in json.loads(pathlib.Path("news.json").read_text(encoding="utf-8"))["items"]}
except Exception:
    pass
candidates = {}
for x in items:
    group = candidates.setdefault(x["category"], [])
    if not any(y["title"] == x["title"] for y in group): group.append(x)
fresh = {k:v[0] for k,v in candidates.items()}
if not fresh: raise RuntimeError("No fresh feeds; preserving previous snapshot")
items = [fresh.get(q[0],old.get(q[0])) for q in queries]
items = [x for x in items if x]
print("Fresh categories:", len(fresh), "Total:", len(items), flush=True)
pathlib.Path("news.json").write_text(json.dumps(dict(updated=datetime.datetime.now(datetime.timezone.utc).isoformat(),items=items,candidates=candidates),ensure_ascii=False),encoding="utf-8")
