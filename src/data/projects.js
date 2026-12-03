// Owner: Claude, see PLAN.md sections 9.4 and 11.4
// Everything the Projects section shows. Add a project by adding ONE entry here (and its pictures in public/projects-images/).
// Any number of projects works (5 now, 10 later): the rail and the rotation adapt on their own.
//
// type        : small tag shown on the Projects page and in the pop-up ('Web App', 'Mobile App', ...).
// date        : shown as "Finished on: <date>" (the old year/semester line is gone).
// team        : 'Group project' | 'Pair project' | 'Solo project'. Shown with the role in the pop-up.
// role        : one or two sentences about what YOU did (shown under "My role").
// cover       : the preview picture on the rail. Web projects use a landscape card (about 1.76 : 1).
// coverRatio  : only for NON-web projects (mobile app): the picture's width / height, so its card is portrait.
// media       : what the pop-up shows, in order: { type: 'image' | 'video', src, alt, caption }. Videos play with controls.
//               caption = the short title shown under the picture in the pop-up (and in the big viewer).
//               Use the shots() helper below for pictures: you give it the file name and the caption.
// liveUrl     : only for projects that are deployed (a website). Leave it out and no "View Live Site" link is shown.
// liveNote    : optional small note shown under the live link (for example that a free host may be slow to wake up).
// demo        : optional test account(s) shown in the pop-up, each with a Copy button. One account: { email, password }.
//               Several (for example customer + seller): an array of { label, email, password }. No admin logins on a
//               public page; the pop-up adds "Admin access available on request." A value of 'PLACEHOLDER' shows no Copy button.
// description : short text for the pop-up.
// downloadUrl : only for apps people install (PeakPlay's APK). Shows a "Download APK" button in the pop-up.
// Titles, covers, media, descriptions, dates, tools, demo accounts and live/download links are all real now.

// Pictures live in public/projects-images. Three projects have their own folder (secure-it, dainggrader, peakplay),
// the other two are loose files named after the project (homehaven-..., fleurease-...).
const img = (file) => encodeURI(`/projects-images/${file}`)

// Builds the media list from [file, caption] pairs. `folder` is '' for loose files or 'folder/' for a folder.
// The alt text (for screen readers) is the project name + the caption.
const shots = (title, folder, list) =>
  list.map(([file, caption]) => ({ type: 'image', src: img(`${folder}${file}`), caption, alt: `${title} ${caption}` }))

export const PROJECTS = [
  {
    id: 'project-1',
    title: 'Secure-IT',
    type: 'Web App',
    date: 'July 2026',
    team: 'Group project',
    role: 'Team leader and sole developer. The idea and concept were mine, and I built the whole system (full-stack) on my own.',
    cover: img('secure-it/landing-page.webp'),
    description:
      'A gamified cybersecurity awareness platform for students. Learn to spot real threats through guided simulations, hands-on challenges, and instant feedback across 10 attack modules.',
    tools: ['Python', 'Flask', 'MongoDB', 'Cloudinary', 'Firebase', 'Tailwind CSS'],
    media: shots('Secure-IT', 'secure-it/', [
      ['landing-page.webp', 'Landing Page'],
      ['login-page.webp', 'Login Page'],
      ['modules-page.webp', 'Modules Page'],
      ['modules-page2.webp', 'Modules Page 2'],
      ['module-information-page.webp', 'Module Information'],
      ['easy-simulation-page.webp', 'Easy Simulation'],
      ['hard-simulation-page.webp', 'Hard Simulation'],
      ['hard-simulation-page2.webp', 'Hard Simulation 2'],
      ['hard-simulation-page3-result.webp', 'Hard Simulation Result'],
      ['quiz-page.webp', 'Quiz Page'],
      ['quiz-result-page.webp', 'Quiz Result'],
      ['badges-page.webp', 'Badges Page'],
      ['certficates-page.webp', 'Certificates Page'], // the file name has a typo ("certficates"), so keep it as is
      ['leaderboards-page.webp', 'Leaderboards'],
      ['community-page.webp', 'Community Page'],
      ['post-details.webp', 'Post Details'],
      ['namecards-page.webp', 'Name Cards Page'],
      ['profile-page.webp', 'Profile Page'],
      ['users-page.webp', 'Users Page'],
    ]),
    liveUrl: 'https://secure-it.onrender.com',
    liveNote: 'May take a moment to wake up on the first visit.', // delete this line if the site is not on a free host
    demo: { email: 'testuser@gmail.com', password: 'password_123' },
  },
  {
    id: 'project-2',
    title: 'DaingGrader',
    type: 'Web App',
    date: 'March 2026',
    team: 'Group project',
    role: 'Web developer. Our team leader built the mobile app and I built the web version. Three of us in the group worked on the AI training.',
    cover: img('dainggrader/home-page.webp'),
    description:
      'A full-stack web platform for grading Filipino dried fish (daing) using AI image analysis. Upload a photo to get a quality grade, browse and purchase daing products, manage orders, and engage in a community forum, with dedicated seller and admin panels for full platform management.',
    tools: ['React', 'TypeScript', 'Vite', 'FastAPI', 'MongoDB', 'Firebase', 'PayMongo', 'YOLOv8', 'Cloudinary', 'Tailwind CSS'],
    media: shots('DaingGrader', 'dainggrader/', [
      ['home-page.webp', 'Home Page'],
      ['about-us-page.webp', 'About Us Page'],
      ['about-daing-page.webp', 'About Daing Page'],
      ['scan-daing-page.webp', 'Scan Daing Page'],
      ['scan-history-page.webp', 'Scan History Page'],
      ['user-scan-history-page.webp', 'User Scan History'],
      ['product-catalog.webp', 'Product Catalog'],
      ['product-catalog2.webp', 'Product Catalog 2'],
      ['product-details.webp', 'Product Details'],
      ['cart-page.webp', 'Cart Page'],
      ['publications-page.webp', 'Publications Page'],
      ['community-post-page.webp', 'Community Posts'],
      ['community-post-page2.webp', 'Community Posts 2'],
      ['post-details.webp', 'Post Details'],
      ['user-profile-page.webp', 'User Profile'],
      ['user-profile-page2.webp', 'User Profile 2'],
      ['seller-dashboard-page.webp', 'Seller Dashboard'],
      ['seller-dashboard-page2.webp', 'Seller Dashboard 2'],
      ['seller-products-management.webp', 'Seller Product Management'],
      ['seller-products-management2.webp', 'Seller Product Management 2'],
      ['seller-orders-page.webp', 'Seller Orders'],
      ['seller-reviews-page.webp', 'Seller Reviews'],
    ]),
    liveUrl: 'https://daing-grader-web.vercel.app',
    demo: [
      { label: 'User', email: 'usertest321@gmail.com', password: 'Password_123' },
      { label: 'Seller', email: 'sellertest321@gmail.com', password: 'Password_123' },
    ],
  },
  {
    id: 'project-3',
    title: 'PeakPlay',
    type: 'Mobile App',
    date: 'March 2026',
    team: 'Pair project',
    role: 'Pair leader. The idea and concept were mine, and I built the full stack (app, API and database).',
    cover: img('peakplay/landing-page.webp'),
    coverRatio: 908 / 2048, // phone screenshot ratio (width / height). Web projects leave this out and use the landscape card
    description:
      'A full-stack mobile e-commerce app for sports gear. Browse products by category, manage a cart, place orders, track order history, and receive real-time push notifications on status updates, with a separate admin panel for product, order, and promo management.',
    tools: ['React Native', 'Expo', 'Node.js', 'Express', 'MongoDB', 'Redux', 'Cloudinary', 'Firebase (FCM)'],
    downloadUrl: 'https://drive.google.com/file/d/1AUc1M0LeAcvKmdHTdrWWDhSKAZIKbSGu/view?usp=sharing',
    demo: { email: 'homehaven983@gmail.com', password: 'Password_123' },
    media: shots('PeakPlay', 'peakplay/', [
      ['landing-page.webp', 'Landing Page'],
      ['login-page.webp', 'Login Page'],
      ['user-product-search.webp', 'Product Search'],
      ['user-wishlist.webp', 'Wishlist'],
      ['user-cart.webp', 'Cart'],
      ['user-checkout.webp', 'Checkout'],
      ['user-orders.webp', 'My Orders'],
      ['user-order-details.webp', 'Order Details'],
      ['user-profile.webp', 'User Profile'],
      ['user-setting-location.webp', 'Location Settings'],
      ['admin-dashboard.webp', 'Admin Dashboard'],
      ['admin-dashboard2.webp', 'Admin Dashboard 2'],
      ['admin-product-page.webp', 'Admin Products'],
      ['admin-category-page.webp', 'Admin Categories'],
      ['admin-stocks-page.webp', 'Admin Stocks'],
      ['admin-promo-page.webp', 'Admin Promos'],
    ]),
    // A video looks like this: { type: 'video', src: '/projects/demo.mp4', alt: 'Project Three demo', caption: 'Demo' }
  },
  {
    id: 'project-4',
    title: 'HomeHaven',
    type: 'Web App',
    date: 'August 2025',
    team: 'Pair project',
    role: 'Pair leader. The idea and concept were mine, and I built the full stack.',
    cover: img('homehaven-landing.webp'),
    description:
      'A full-stack e-commerce platform for home furnishings with three user roles: customer, seller, and admin. Customers browse and order products, sellers manage their catalog, and admins oversee users and orders across the platform.',
    tools: ['Node.js', 'Express', 'MySQL', 'jQuery', 'HTML', 'CSS'],
    media: shots('HomeHaven', '', [
      ['homehaven-landing.webp', 'Landing Page'],
      ['homehaven-products.webp', 'Products Page'],
      ['homehaven-product-details.webp', 'Product Details'],
    ]),
    liveUrl: 'https://homehaven-jquery.vercel.app/',
    demo: [
      { label: 'Customer', email: 'carlosmendoza@gmail.com', password: 'password&123' },
      { label: 'Seller', email: 'mariasantos@homehaven.com', password: 'password&123' },
    ],
  },
  {
    id: 'project-5',
    title: 'FleurEase',
    type: 'Web App',
    date: 'November 2025',
    team: 'Pair project',
    role: 'Pair leader. The idea and concept were mine, and I built the full stack.',
    cover: img('fleurease-landing.webp'),
    description:
      'A full-stack e-commerce flower shop where users can browse and order flowers by occasion, manage their cart, track orders, and receive email receipts with PDF attachments. Admins can manage products, categories, users, and view sales charts.',
    tools: ['React', 'Node.js', 'Express', 'MongoDB', 'Cloudinary', 'Firebase'],
    media: shots('FleurEase', '', [
      ['fleurease-landing.webp', 'Landing Page'],
      ['fleurease-products.webp', 'Products Page'],
      ['fleurease-products2.webp', 'Products Page 2'],
    ]),
    liveUrl: 'https://fleur-ease.vercel.app',
    demo: { email: 'nenitaalegro0852@gmail.com', password: 'password_123' },
  },
]
