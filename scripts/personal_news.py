import json, urllib.request, urllib.parse, xml.etree.ElementTree as ET, datetime, pathlib, concurrent.futures
queries=[("energy","international oil gas LNG market when:2d","en-US","US","US:en",3),("china-russia","Россия Китай сотрудничество when:3d","ru","RU","RU:ru",1),("china-kazakhstan","Казахстан Китай сотрудничество when:3d","ru","RU","RU:ru",1),("tech","технологии искусственный интеллект электроника when:2d","ru","RU","RU:ru",2)]
def fetch(q):
    cat,term,hl,gl,ceid,count=q
    url="https://news.google.com/rss/search?"+urllib.parse.urlencode(dict(q=term,hl=hl,gl=gl,ceid=ceid))
    req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0"})
    with urllib.request.urlopen(req,timeout=20) as r: root=ET.fromstring(r.read())
    out=[]
    for item in root.findall("./channel/item"):
        title=item.findtext("title","")
        link=item.findtext("link","")
        source=item.find("source")
        if not title or not link.startswith("https://"): continue
        image=""
        for child in item.iter():
            if child.tag.endswith("}thumbnail") or child.tag.endswith("}content"):
                u=child.get("url","")
                if u.startswith("https://"): image=u;break
        out.append(dict(category=cat,title=title,url=link,source=source.text if source is not None else "",published=item.findtext("pubDate",""),image=image))
        if len(out)>=count:break
    return out
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    groups=list(pool.map(fetch,queries))
items=[x for group in groups for x in group]
if len(items)!=7: raise RuntimeError("Incomplete feed; preserving previous snapshot")
pathlib.Path("news.json").write_text(json.dumps(dict(updated=datetime.datetime.now(datetime.timezone.utc).isoformat(),items=items),ensure_ascii=False),encoding="utf-8")
