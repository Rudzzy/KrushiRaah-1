import httpx
import asyncio

async def fetch():
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
    }
    async with httpx.AsyncClient(headers=headers, follow_redirects=True) as client:
        r = await client.get('https://pib.gov.in/Rss/RssEnglish.aspx?MinId=1')
        print(r.status_code)
        print(r.text[:200])

if __name__ == '__main__':
    asyncio.run(fetch())
