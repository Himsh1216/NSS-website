// Links and contacts used across the site. Edit here, not in the pages.
export const siteConfig = {
  // Google Form for new volunteers ("Join NSS IIT Bhubaneswar", created by automation/nss-publisher.gs).
  // If it's emptied, the Join buttons open an email to the coordinator instead.
  volunteerFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc56eUHeVObxBP6dXN6Z2k62b4_hv4aWyEn3V_cwFTXRLOC2Q/viewform',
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
