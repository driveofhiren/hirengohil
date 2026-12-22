const resumeData = {
	imagebaseurl: 'https://driveofhiren.github.io/',
	name: 'Hiren Gohil',
	role: 'Web developer, music producer, graphic designer',
	cv: 'https://drive.google.com/file/d/1s5KAkCp5Oa4t-nz1BMXVxuhjjgk1nfXF/view?usp=drive_link',
	intro: 'I work across full stack development, IT systems and infrastructure, and digital media production.',
	socialLinks: [
		{
			icon: 'linkedin',
			label: 'LinkedIn',
			url: 'https://www.linkedin.com/in/hiren-gohil-362356142/',
		},
		{
			icon: 'github',
			label: 'GitHub',
			url: 'https://github.com/driveofhiren',
		},
		{
			icon: 'instagram',
			label: 'Instagram, personal',
			url: 'https://www.instagram.com/h.gohil/',
		},
		{
			icon: 'instagram',
			label: 'Instagram, Spirit Toy',
			url: 'https://www.instagram.com/spirit.toy/',
		},
		{
			icon: 'youtube',
			label: 'YouTube',
			url: 'https://www.youtube.com/channel/UCRN6zHj_YuzDrH9qTw6FMIQ',
		},
	],

	aboutme:
		"I'm Hiren Yogeshbhai Gohil, a tech enthusiast with a Bachelor's in Information & Technology from SVIT, Vasad, India, and a post-graduate credential in Web Development from Conestoga College. I have a diverse background, having worked as a Technician, Graphic Designer, and Music Producer for multiple record labels. Let's innovate together!",

	email: 'hirengohil7792@gmail.com',
	phone: '+1-437-799-3689',
	instagramId: 'h.gohil',
	soundcloudId: 'spirittoy',
	youtubeId: '@spirittoy5420',
	linkedinId: 'hiren-gohil-362356142',
	spotifyId: '4G4Ko6bMdUf1hADOhCkd4c',
	education: [
		{
			UniversityName: 'Conestoga College',
			specialization: 'Web Development(Post Graduation)',
			MonthOfPassing: 'April',
			YearOfPassing: '2024',
			Achievements: '3.67 GPA',
		},
		{
			UniversityName: 'SVIT, Vasad',
			specialization: 'Information & Technology(Bachelors)',
			MonthOfPassing: 'July',
			YearOfPassing: '2020',
			Achievements: '3.12 GPA',
		},
	],
	work: [
		{
			CompanyName: 'Shivam Computer',
			specialization: 'Technician',
			MonthOfLeaving: 'April',
			YearOfLeaving: '2014',
			Achievements: '',
		},
		{
			CompanyName: 'Numerator',
			specialization: 'Data Classification Associate',
			MonthOfLeaving: 'Dec',
			YearOfLeaving: '2022',
			Achievements: '',
		},
	],
	skills: [
		{
			group: 'Front end',
			items: [
				'HTML5, CSS',
				'Tailwind CSS',
				'JavaScript',
				'React.js, Next.js',
				'WordPress',
			],
		},
		{
			group: 'Back end',
			items: [
				'Node.js, Express.js',
				'Python (Flask, Django)',
				'PHP',
				'ASP.NET',
				'GraphQL, RESTful APIs',
			],
		},
		{
			group: 'Data and cloud',
			items: [
				'SQL',
				'MongoDB, Firebase',
				'AWS (EC2, S3, Lambda)',
				'Docker',
				'GitHub',
			],
		},
		{
			group: 'AI and analysis',
			items: [
				'Python (Pandas, NumPy)',
				'Generative AI',
				'Prompt engineering',
				'Machine learning basics',
			],
		},
		{
			group: 'IT systems',
			items: [
				'System administration',
				'Network fundamentals',
				'ServiceNow',
			],
		},
		{
			group: 'Support',
			items: [
				'Hardware and software troubleshooting',
				'Windows, macOS, Linux',
				'Word, Excel, PowerPoint',
			],
		},
		{
			group: 'Design',
			items: ['Figma, Adobe XD', 'Photoshop, Illustrator', 'Canva'],
		},
		{
			group: 'Audio and video',
			items: [
				'FL Studio, Adobe Audition',
				'Premiere Pro',
				'After Effects',
			],
		},
	],

	// Images live in public/images/graphics. Each one has a full size file
	// (<file>.webp) and a small one for the grid (<file>-sm.webp).
	graphics: [
		{
			id: 'nullzec',
			title: 'Nullzec',
			description: 'Social media posts that explain security threats.',
			items: [
				{ file: 'nullzec-grandoreiro', name: 'Grandoreiro banking malware post' },
				{ file: 'nullzec-locky', name: 'Locky ransomware post' },
				{ file: 'nullzec-mitm', name: 'Man-in-the-middle attacks post' },
				{ file: 'nullzec-mamba', name: 'Mamba ransomware post' },
				{ file: 'nullzec-exploits', name: 'Software vulnerabilities post' },
				{ file: 'nullzec-hygiene', name: 'Cyber hygiene post' },
				{ file: 'nullzec-tailgating', name: 'Tailgating post' },
			],
		},
		{
			id: 'prakarsh',
			title: 'Prakarsh',
			description:
				'Branding for the technical symposium at SVIT, Vasad: logo, shirts, certificates, signs and Snapchat filters.',
			items: [
				{ file: 'prakarsh-banner', name: 'Welcome banner' },
				{ file: 'prakarsh-tshirt', name: 'T-shirt' },
				{ file: 'prakarsh-logo', name: 'Prakarsh XIII logo' },
				{ file: 'prakarsh-certificate-xiii', name: 'Prakarsh XIII certificate' },
				{ file: 'prakarsh-certificate-xiv', name: 'Prakarsh XIV certificate' },
				{ file: 'prakarsh-id-card', name: 'Prakarsh XIV ID card' },
				{ file: 'prakarsh-memento', name: 'Winner memento' },
				{ file: 'prakarsh-filter-feather', name: 'Snapchat filter, feather' },
				{ file: 'prakarsh-filter-letters', name: 'Snapchat filter, lettering' },
				{ file: 'svit-filter', name: 'Snapchat filter, SVIT' },
			],
		},
	],

	// Projects with live: true get a large tile. The rest go in the GitHub list.
	portfolio: [
		{
			name: 'Live Video to Music Generator',
			description:
				'Watches live video and turns it into music as it plays. Objects, scenes and lighting become musical prompts for generative AI.',
			tech: 'YOLO, OpenCV, Places365, generative AI',
			url: 'https://back-493224371746.us-east1.run.app/',
			live: true,
		},
		{
			name: 'YourStars',
			description:
				'Connects people through shared astrological placements, with a space to explore them and talk.',
			url: 'https://yourstars.vercel.app/',
			live: true,
		},
		{
			name: 'ShiftTime',
			description: 'Employee scheduling and time management.',
			tech: 'React.js, Node.js, Flutter',
			url: 'https://shifttime.vercel.app/',
			live: true,
		},
		{
			name: 'Judgement',
			description:
				'A card game where you predict how many rounds you will win. Accurate predictions score points, and a Master Suit makes it harder.',
			url: 'http://judgementhiren.s3-website.us-east-2.amazonaws.com/',
			live: true,
		},
		{
			name: 'TorpoDect',
			description:
				"Watches a driver's eyes with face detection and sounds an alarm if they start to fall asleep.",
			tech: 'Python',
			url: 'https://github.com/driveofhiren/TorpoDect',
		},
		{
			name: 'Employee Management Portal',
			description: 'Manages employee details.',
			tech: 'React, GraphQL',
			url: 'https://github.com/driveofhiren/ems',
		},
		{
			name: 'E-commerce Store',
			description: 'A platform for buying and selling items.',
			tech: 'PHP, MySQL',
			url: 'https://github.com/driveofhiren/ecomphp',
		},
		{
			name: 'Book Store',
			description:
				'An online bookshop with user accounts, product management and order processing.',
			tech: 'ASP.NET',
			url: 'https://github.com/driveofhiren/Book-Store',
		},
		{
			name: 'Cosmetics Store',
			description: 'A website for a cosmetics shop.',
			tech: 'HTML, CSS',
			url: 'https://github.com/driveofhiren/Cosmeticd',
		},
		{
			name: 'Bakery Store',
			description: 'A simple, easy to use website for a bakery.',
			tech: 'HTML, CSS',
			url: 'https://github.com/driveofhiren/bakery',
		},
		{
			name: 'Musical Artist',
			description: 'A website for a musician.',
			tech: 'HTML, CSS, WordPress',
			url: 'https://github.com/driveofhiren/Artist-Website',
		},
	],
	music: [
		{
			id: 1,
			name: 'LoopChild',
			url: 'https://open.spotify.com/track/5q8qBWksVF89iALJPs90Iq?si=ac7c651f89004dd2',
		},
		{
			id: 2,
			name: 'NeuroWeave',
			url: 'https://open.spotify.com/track/1NYk83B7KjQXyj4PVsW66t',
		},
		{
			id: 3,
			name: 'Tanha',
			url: 'https://open.spotify.com/track/2ksraD1lL76YJyGGuhyBmk?si=e73781686b5a4090',
		},
		{
			id: 4,
			name: 'Mahiya',
			url: 'https://open.spotify.com/album/3OVfehhI2muqHQIc4r3wae?si=sfi7XUhiRi2k0kPKp_-dpA',
		},
		{
			id: 5,
			name: 'Masters',
			url: 'https://open.spotify.com/track/1YzO9G2ubLqj6tBjWfY2jG?si=a337a283b9fe4298',
		},
		{
			id: 6,
			name: 'Masters (Slowed and Reverb)',
			url: 'https://open.spotify.com/track/49XBPjiXJqMNTtPhZIclwR?si=623fedc5d7524d9e',
		},
		{
			id: 7,
			name: 'Tranquil',
			url: 'https://open.spotify.com/track/0kY03hvGKov6olyWyg7wey?si=e8457e29a63149ae',
		},
		{
			id: 8,
			name: 'Ashle',
			url: 'https://open.spotify.com/track/6ct4xQaoDpwIlJuKtvVcCL',
		},
		{
			id: 9,
			name: 'Osho Wave',
			url: 'https://open.spotify.com/album/20j9Vc4dMVlP3cyabv14D1?si=9i59uigKQVazTvNjm3q7jw',
		},
	],
}

export default resumeData
