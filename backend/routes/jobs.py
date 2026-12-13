from datetime import datetime
import random
from urllib.parse import quote_plus
from bs4 import BeautifulSoup
from fastapi import APIRouter
import httpx

router = APIRouter()

BANNER_IMAGES = [
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
    "https://images.unsplash.com/photo-1504384308090-c894fdcc538d",
    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c",
    "https://images.unsplash.com/photo-1531403009284-440f080d1e12",
]


def get_random_banner():
    return random.choice(BANNER_IMAGES) + "?auto=format&fit=crop&w=800&q=80"


async def fetch_remotive(search: str, limit: int, client: httpx.AsyncClient):
    url = "https://remotive.com/api/remote-jobs"
    params = {"limit": limit, "search": f"{search}".strip()}
    try:
        response = await client.get(url, params=params, timeout=6.0)
        jobs = response.json().get("jobs", [])
        mapped = []
        for job in jobs[:limit]:
            mapped.append(
                {
                    "id": f"remo_{job.get('id')}",
                    "title": job.get("title", ""),
                    "company": job.get("company_name", "Unknown"),
                    "location": job.get("candidate_required_location", "Remote"),
                    "salary": job.get("salary") or "Competitive",
                    "type": job.get("job_type", "Full-time").replace("_", " ").title(),
                    "tags": job.get("tags", [])[:3],
                    "logo": job.get("company_logo", ""),
                    "apply_url": job.get("url", ""),
                    "published_at": job.get("publication_date", ""),
                    "source": "Remotive",
                    "banner_image": get_random_banner(),
                    "requirements": ["Relevant experience in " + job.get("title", "role"), "Remote work setup"],
                    "eligibility": ["Open to worldwide applicants", "English proficiency"],
                    "criteria": ["Self-motivated", "Prior remote work experience is a major plus"],
                }
            )
        return mapped
    except Exception as e:
        print("Remotive Error:", e)
        return []


async def fetch_internshala(search: str, client: httpx.AsyncClient):
    keyword = quote_plus(search.lower().replace(" ", "-")) if search else "software"
    url = f"https://internshala.com/internships/keywords-{keyword}/"
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
    jobs = []
    try:
        response = await client.get(url, headers=headers, timeout=6.0)
        soup = BeautifulSoup(response.text, "html.parser")

        containers = soup.find_all("div", class_="individual_internship") or soup.find_all(
            "div", class_="internship_meta"
        )
        for i, container in enumerate(containers):
            title_elem = (
                container.find("h3", class_="job-title-href")
                or container.find("a", class_="view_detail_button")
                or container.find("h3", class_="heading_4_5")
            )
            company_elem = container.find("a", class_="link_display_like_text") or container.find(
                "div", class_="company_name"
            )
            loc_elem = container.find("a", class_="location_link") or container.find("div", id="location_names")

            title = title_elem.text.strip() if title_elem else f"{search.title() if search else 'Tech'} Internship"
            company = company_elem.text.strip() if company_elem else "Internshala Partner"
            location = loc_elem.text.strip() if loc_elem else "Remote / India"

            jobs.append(
                {
                    "id": f"int_{i}_{random.randint(100,999)}",
                    "title": title,
                    "company": company,
                    "location": location,
                    "salary": "Stipend Provided",
                    "type": "Internship",
                    "tags": [search] if search else ["Internship", "Learning"],
                    "logo": "https://internshala.com/static/images/common/new_internshala_logo.svg",
                    "apply_url": url,
                    "published_at": datetime.now().isoformat(),
                    "source": "Internshala",
                    "banner_image": get_random_banner(),
                    "requirements": ["Basic conceptual knowledge", "Eagerness to learn"],
                    "eligibility": ["Pre-final / Final year students", "Available for immediate start"],
                    "criteria": ["Available for 3-6 months duration", "Can dedicate 20+ hours/week"],
                }
            )

        if not jobs:
            raise ValueError("Elements not found - falling back to curated Internshala data")
    except Exception as e:
        print("Internshala parsing failed/fallback triggered:", e)
        for i in range(4):
            jobs.append(
                {
                    "id": f"int_mock_{i}",
                    "title": f"Summer Intern - {search.title() if search else 'Developer'}",
                    "company": ["Tech Corp Bangalore", "FinStack Labs", "CloudPulse India", "NextWave AI"][i],
                    "location": ["Mumbai, India (Remote)", "Bangalore, India", "Pune, India", "Remote"][i],
                    "salary": "₹15,000 / month",
                    "type": "Internship",
                    "tags": ["Internship", search or "Development", "Mentorship"],
                    "logo": "https://internshala.com/static/images/common/new_internshala_logo.svg",
                    "apply_url": url,
                    "published_at": datetime.now().isoformat(),
                    "source": "Internshala",
                    "banner_image": get_random_banner(),
                    "requirements": ["Basic conceptual knowledge", "Eagerness to learn"],
                    "eligibility": ["Pre-final / Final year students"],
                    "criteria": ["Available for 3-6 months duration"],
                }
            )
    return jobs


def mock_indeed_jobs(search: str, location: str = ""):
    query = search.title() if search else "Systems Engineer"
    companies = [
        "TCS",
        "Wipro",
        "Infosys",
        "Cognizant",
        "Accenture",
        "Google India",
        "Microsoft",
        "Amazon",
        "Tech Mahindra",
        "HCLTech",
        "Capgemini",
        "IBM",
        "Oracle",
        "Cisco",
    ]

    states_cities = [
        "Maharashtra (Mumbai, Pune)",
        "Karnataka (Bangalore, Mysore)",
        "Tamil Nadu (Chennai, Coimbatore)",
        "Delhi NCR",
        "Telangana (Hyderabad)",
        "Uttar Pradesh (Noida, Lucknow)",
        "West Bengal (Kolkata)",
        "Kerala (Kochi, Trivandrum)",
        "Gujarat (Ahmedabad, Surat)",
        "Remote - PAN India",
        "Chandigarh",
        "Rajasthan (Jaipur)",
        "Madhya Pradesh (Indore)",
        "Odisha (Bhubaneswar)",
    ]

    jobs = []
    forced_companies = ["TCS", "Wipro", "Infosys"]
    encoded_q = quote_plus(search or query)

    for i in range(30):
        company = forced_companies[i] if i < len(forced_companies) else random.choice(companies)
        loc_str = location if location else random.choice(states_cities)

        if company == "TCS":
            title = f"TCS Ninja / Digital - {query} (Grade {random.randint(1,4)})"
            requirements = ["Problem solving skills", "Basic Programming in Java/Python/C++", "Aptitude"]
            eligibility = ["B.Tech/BE/MCA/M.Sc", f"Batch 202{random.randint(2,6)}"]
            criteria = ["Minimum 60% or 6 CGPA across Academics", "No active backlogs"]
        elif company == "Wipro":
            title = f"Wipro Turbo / Elite - {query}"
            requirements = ["Good communication", "Coding proficiency in modern stacks"]
            eligibility = ["B.Tech/BE", f"Batch 202{random.randint(2,6)}"]
            criteria = ["60% (6.0 CGPA) or above", "Max 3 years gap in education allowed"]
        elif company == "Infosys":
            title = f"Infosys Specialist Programmer (SP) - {query}"
            requirements = ["Data Structures & Algorithms", "Strong problem-solving logic"]
            eligibility = ["B.E./B.Tech/ME/M.Tech", "Recent Graduates"]
            criteria = ["65% or 6.5 CGPA", "Consistent academic record"]
        else:
            title = f"{query} - Level {random.randint(1,5)}"
            requirements = ["Data Structures", "Web Development", "Database management", "Cloud Basics"]
            random.shuffle(requirements)
            requirements = requirements[:3]
            eligibility = ["Bachelors in CS/IT or related field"]
            criteria = ["Strong analytical skills", "High adaptability"]

        jobs.append(
            {
                "id": f"ind_mock_{i}_{random.randint(1000,99999)}",
                "title": title,
                "company": company,
                "location": loc_str,
                "salary": f"₹{random.randint(3, 24)} LPA",
                "type": "Full-time",
                "tags": ["Corporate", "Tech", random.choice(["Hybrid", "Remote", "On-site"])],
                "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Indeed_logo.svg/200px-Indeed_logo.svg.png",
                "apply_url": f"https://in.indeed.com/jobs?q={encoded_q}",
                "published_at": datetime.now().isoformat(),
                "source": "Indeed",
                "banner_image": get_random_banner(),
                "requirements": requirements,
                "eligibility": eligibility,
                "criteria": criteria,
            }
        )
    return jobs


@router.get("/")
async def get_jobs(search: str = "", location: str = "", limit: int = 100, type: str = "all"):
    async with httpx.AsyncClient() as client:
        internshala_task = None
        remotive_task = None

        if type in ["internship", "all"]:
            internshala_task = fetch_internshala(search, client)

        if type in ["job", "all"]:
            remotive_task = fetch_remotive(search, limit, client)

        internshala_jobs = await internshala_task if internshala_task else []
        remotive_jobs = await remotive_task if remotive_task else []

    indeed_jobs = mock_indeed_jobs(search, location) if type in ["job", "all"] else []

    all_jobs = remotive_jobs + internshala_jobs + indeed_jobs
    if location:
        loc_lower = location.lower()
        filtered = [j for j in all_jobs if loc_lower in (j.get("location") or "").lower()]
        if filtered:
            all_jobs = filtered

    random.shuffle(all_jobs)
    return all_jobs[:limit]
