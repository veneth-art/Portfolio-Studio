import json, re

with open('index.html', 'r') as f:
    content = f.read()

match = re.search(r'<script type="application/ld\+json">(.*?)</script>', content, re.DOTALL)
if match:
    try:
        data = json.loads(match.group(1).strip())
        print("JSON-LD is valid!")
        print(json.dumps(data, indent=2))
    except json.JSONDecodeError as e:
        print(f"JSON-LD INVALID: {e}")
else:
    print("No JSON-LD block found")
