SETUP
1. Replace GTM-XXXXXXX with your container ID in all 5 HTML files (find and replace in VS Code).
2. In contact.html, set your real Instagram profile URL.
3. Images (optional): assets/project-1..4.jpg, assets/template-1..3.jpg, assets/certificate-1..4.jpg (16:9).
4. Live demos: in projects.html put each URL in data-demo="".
5. GitHub buttons point to your profile; change each href to the project repository.
6. Contact form: set FORM_ENDPOINT in app.js to receive messages directly.
7. Test with GTM Preview. Host the folder on GitHub Pages or Netlify.

GTM: add a Custom Event trigger for each event below and send it to GA4.
For the 5 eCommerce events, enable "Send Ecommerce data" from the Data Layer.
eCommerce: select_item, view_item, add_to_cart, begin_checkout, purchase
Custom: theme_toggle, github_click, resume_download, hire_me_click, certificate_view, skill_filter_used,
project_view, live_demo_click (only after a demo URL is added), contact_form_start, generate_lead,
email_click, linkedin_click, instagram_click
