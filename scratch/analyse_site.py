import urllib.request
import re
from html.parser import HTMLParser

class NaayaHTMLParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.headings = []
        self.images = []
        self.scripts = []
        self.links = []
        self.canonicals = []
        self.json_ld = []
        self.current_tag = None
        self.in_json_ld = False

    def handle_starttag(self, tag, attrs):
        self.current_tag = tag
        attr_dict = dict(attrs)
        
        # Headings
        if tag in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
            self.headings.append((tag, attr_dict))

        # Images
        elif tag == 'img':
            self.images.append(attr_dict)

        # Scripts
        elif tag == 'script':
            src = attr_dict.get('src', '')
            script_type = attr_dict.get('type', '')
            if src:
                self.scripts.append(src)
            if script_type == 'application/ld+json':
                self.in_json_ld = True

        # Canonical
        elif tag == 'link' and attr_dict.get('rel') == 'canonical':
            self.canonicals.append(attr_dict.get('href'))

        # Links
        elif tag == 'a':
            href = attr_dict.get('href', '')
            self.links.append(href)

    def handle_endtag(self, tag):
        if tag == 'script':
            self.in_json_ld = False

    def handle_data(self, data):
        if self.in_json_ld:
            self.json_ld.append(data)

def audit_url(url):
    print(f"\n--- AUDITING {url} ---")
    req = urllib.request.Request(
        url, 
        headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
    )
    try:
        with urllib.request.urlopen(req) as response:
            html = response.read().decode('utf-8')
            parser = NaayaHTMLParser()
            parser.feed(html)
            
            # 1. Title & description
            title_match = re.search(r'<title>(.*?)</title>', html, re.IGNORECASE)
            title = title_match.group(1) if title_match else "None"
            desc_match = re.search(r'<meta\s+name="description"\s+content="(.*?)"', html, re.IGNORECASE)
            desc = desc_match.group(1) if desc_match else "None"
            print(f"Title: {title}")
            print(f"Description: {desc}")
            
            # 2. Canonical
            print(f"Canonicals found: {parser.canonicals}")
            
            # 3. Headings
            print(f"Headings count: {len(parser.headings)}")
            for tag, attrs in parser.headings[:10]:
                print(f"  - {tag}: class='{attrs.get('class', '')}'")
            if len(parser.headings) > 10:
                print(f"  ... and {len(parser.headings) - 10} more headings")
                
            # 4. Images
            print(f"Images count: {len(parser.images)}")
            missing_alt = 0
            image_extensions = {}
            for img in parser.images:
                src = img.get('src', '')
                alt = img.get('alt')
                if alt is None or alt.strip() == '':
                    missing_alt += 1
                ext = src.split('.')[-1].split('?')[0].lower() if '.' in src else 'unknown'
                image_extensions[ext] = image_extensions.get(ext, 0) + 1
            print(f"  - Missing ALT: {missing_alt}")
            print(f"  - Image extensions: {image_extensions}")
            
            # 5. Scripts
            print(f"External Scripts: {len(parser.scripts)}")
            for src in parser.scripts:
                print(f"  - {src}")
                
            # 6. JSON-LD
            print(f"JSON-LD count: {len(parser.json_ld)}")
            for ld in parser.json_ld:
                print(f"  - Content preview: {ld[:150]}...")
                
    except Exception as e:
        print(f"Error auditing {url}: {e}")

if __name__ == '__main__':
    audit_url("https://my-naaya.com/")
    audit_url("https://my-naaya.com/boutique")
    audit_url("https://my-naaya.com/produits/boite-histoire-naaya")
