// Links and contacts used across the site. Edit here, not in the pages.
export const siteConfig = {
  // Google Form for new volunteers. Paste the form's "Send" link here once it exists;
  // until then the Join buttons open an email to the coordinator instead.
  volunteerFormUrl: '',
  coordinatorEmail: 'coordinator.nss@iitbbs.ac.in',
  // NSS Coordinator's office number, as listed on iitbbs.ac.in (Professors-in-Charge).
  phone: '0674-713-5720',
  social: [
    { name: 'Facebook', url: 'https://www.facebook.com/nssiitbbskhordha', icon: 'fa-facebook' },
    { name: 'X', url: 'https://x.com/nssiitbbkhordha', icon: 'fa-x-twitter' },
    { name: 'Instagram', url: 'https://www.instagram.com/nss_iitbbs_khordha/', icon: 'fa-instagram' },
  ],
};

export const joinUrl =
  siteConfig.volunteerFormUrl ||
  `mailto:${siteConfig.coordinatorEmail}?subject=${encodeURIComponent('I want to join NSS IIT Bhubaneswar')}`;
