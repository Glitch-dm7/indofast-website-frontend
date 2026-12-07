export interface Leader {
  name: string;
  role: string;
  photo: string;
  position: string;
  linkedin: string;
  bio: string;
}
export const groups: Record<"board" | "portfolios" | "departments", Leader[]> =
  {
    board: [
      {
        name: "Mathew Varghese",
        role: "Chairman",
        photo: "/media/about/mathew-varghese.webp",
        position: "46.2% 17.8%",
        linkedin: "https://www.linkedin.com/in/mathew-varghese-1680b1207/",
        bio: "Mathew Varghese serves as the Executive Director and State Head for Delhi & Haryana at IndianOil. He is an accomplished energy professional with over three decades of experience spanning Petroleum Marketing, Human Capital Development, and Corporate Strategy. A management graduate, Mathew played a key role in the transformation and growth of India’s largest commercial enterprise.  A firm believer in integrating people, process, and purpose, Mathew brings to the table a rare blend of executional excellence, cross-functional agility, and board-level strategic insight.",
      },
      {
        name: "Chetan Maini",
        role: "Board of Director",
        photo: "/media/about/chetan-maini.webp",
        position: "44% 17.6%",
        linkedin: "https://www.linkedin.com/in/mainichetan/",
        bio: "Chetan Maini is a Co-Founder, SUN Mobility and a pioneer in clean mobility with over two decades of experience in electric, hybrid, and solar vehicle technologies. He founded Reva Electric Car Company, launching one of the world’s first mass-produced EVs, and now, as Founder and Chairman of SUN Mobility, he leads their mission to accelerate EV adoption through a universal battery swapping platform. With 40+ global patents, he has played a key role in shaping India’s EV policy and is recognized globally for his contributions to sustainable mobility.",
      },
      {
        name: "Atanu Mandal",
        role: "Board of Director",
        photo: "/media/about/atanu-mandal.webp",
        position: "44% 18.7%",
        linkedin: "https://www.linkedin.com/in/atanu-mandal-a7129a49/",
        bio: "Mr. Atanu Mandal, a Product Engineering graduate from BIT Sindri with a PGDMM from IGNOU, joined Indian Oil in 1992. With over 30 years of experience across LPG, Retail, and Vigilance, he has served as State Retail Head for Telangana & Andhra Pradesh and Head of Vigilance for the Western Region. Currently Executive Director (Retail Transformation) at IOC, he leads initiatives in Alternate Energy (CNG, CBG, LNG, Solar, EVCS, BSS), Non-Fuel Retail, and Wayside Amenities. A collaborative and results-driven leader, he has played a key role in shaping policies for dealer selection, financial guidelines, and retail transformation.",
      },
      {
        name: "Mike Nakrani",
        role: "Board of Director",
        photo: "/media/about/mike-nakrani.webp",
        position: "48.7% 17.5%",
        linkedin: "https://www.linkedin.com/in/mike-nakrani-28400012/",
        bio: "Mike Nakrani is the Chairman and CEO of VEV, a Vitol-owned company dedicated to electrification and mobility services. With over two decades of global leadership experience in the mobility sector, he has previously held key roles at BP and Ford, where he spearheaded initiatives in electric vehicles, hydrogen technology, and smart mobility solutions.Mike is deeply committed to accelerating the transition to zero-emission transportation and is leading VEV’s mission to build a sustainable, global mobility platform.",
      },
    ],
    portfolios: [
      {
        name: "Kamaldeep Singh",
        role: "CEO, Indofast Energy",
        photo: "/media/about/kamaldeep-singh.jpg",
        position: "center",
        linkedin:
          "https://www.linkedin.com/in/kamaldeep-singh-3724452/?isSelfProfile=false",
        bio: "Kamaldeep Singh is a business leader with over 25 years of experience building, scaling and transforming large consumer businesses. His leadership spans retail, food and FMCG, omnichannel and digital commerce, with a track record of leading complex businesses through growth and transformation.  He has served as CEO of Big Bazaar, CEO of DealShare, and President – Food & FMCG Business at Future Group. An alumnus of the Institute of Rural Management Anand (IRMA) and a Production Engineering graduate from Punjab Technical University, Kamaldeep is known for combining a deep understanding of the Indian consumer with strategic clarity, execution rigor and a builder’s mindset.",
      },
      {
        name: "Prem Tarun Karnati",
        role: "CFO, Indofast Energy",
        photo: "/media/about/prem-tarun-karnati.webp",
        position: "46.6% 15.2%",
        linkedin: "https://www.linkedin.com/in/prem-tarun-karnati-9927683a/",
        bio: "Prem Tarun, CFO at Indofast Energy, brings over 16 years of experience in financial strategy and operations, including key roles at Indian Oil Corporation. A qualified cost accountant (ICMAI) with a PG Diploma in Management from Jadavpur University, he has expertise in management accounting, treasury, receivables, and SAP. His leadership continues to drive Indofast’s financial growth and sustainability.",
      },
      {
        name: "Rajat Malhan",
        role: "Chief Business Officer",
        photo: "/media/about/rajat-malhan.webp",
        position: "47.4% 14.3%",
        linkedin: "https://www.linkedin.com/in/rajat-malhan-31a41a4/",
        bio: "Rajat Malhan is Chief Business Officer at Indofast Energy, leading business development for 2&3 wheelers, strategic partnerships, and OEMs. With over 17 years of experience, including a decade in cleantech, he has held leadership roles at SUN Mobility, SUN Renewables, and Hindustan Power. He has also consulted with McKinsey & Co. and Frost & Sullivan, and was a core member of the National Solar Energy Federation of India (NSEFI).",
      },
    ],
    departments: [
      {
        name: "Ravi Shankar Bilochi",
        role: "Vice President - Technology",
        photo: "/media/about/ravi-shankar-bilochi.webp",
        position: "47.2% 16.8%",
        linkedin: "https://www.linkedin.com/in/ravi-shankar-bilochi/",
        bio: "",
      },
      {
        name: "Akhil Shastry",
        role: "Vice President - Operations",
        photo: "/media/about/akhil-shastry.webp",
        position: "49.4% 15.9%",
        linkedin: "https://www.linkedin.com/in/akhil-shastry-vp-ops/",
        bio: "",
      },
      {
        name: "Varsha Ramesh",
        role: "Head - Brand & Marketing",
        photo: "/media/about/varsha-ramesh.webp",
        position: "51.4% 20%",
        linkedin: "https://www.linkedin.com/in/varsha-ramesh-62847bb9/",
        bio: "",
      },
      {
        name: "Priyadarshini Goswami",
        role: "Head - HR & Admin",
        photo: "/media/about/priyadarshini-goswami.webp",
        position: "50.8% 19.5%",
        linkedin: "https://www.linkedin.com/in/priyadarshini-goswami-0502479a/",
        bio: "",
      },
      {
        name: "Sukanya Borgohain",
        role: "Head - Business Strategy",
        photo: "/media/about/sukanya-borgohain.webp",
        position: "47.3% 20.3%",
        linkedin: "https://www.linkedin.com/in/sukanya-borgohain-b008b092/",
        bio: "",
      },
      {
        name: "Piyush Anand",
        role: "Head - Asset Assurance & Recovery",
        photo: "/media/about/piyush-anand.webp",
        position: "45.8% 17.4%",
        linkedin: "https://www.linkedin.com/in/piyushanand010988/",
        bio: "",
      },
      {
        name: "Atri Agarwal",
        role: "Head - Supply Chain Management",
        photo: "/media/about/atri-agarwal.webp",
        position: "55.9% 17.8%",
        linkedin: "https://www.linkedin.com/in/atri-agarwal-67a60817/",
        bio: "",
      },
      {
        name: "Sharath Hirale",
        role: "Head - Stores and Logistics",
        photo: "/media/about/sharath-hirale.webp",
        position: "44.7% 22%",
        linkedin: "https://www.linkedin.com/in/sharath-hirale-j-3599373b1/",
        bio: "",
      },
      {
        name: "Alka Singh",
        role: "Head - Legal",
        photo: "/media/about/alka-singh.webp",
        position: "52.5% 17.8%",
        linkedin: "https://www.linkedin.com/in/alka-singh-a8177215/",
        bio: "",
      },
    ],
  };
