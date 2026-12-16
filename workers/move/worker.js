export default {
  fetch(request) {
    const url = new URL(request.url);
    const isDutch = url.pathname === '/nl' || url.pathname.startsWith('/nl/');
    const target = isDutch ? 'https://www.hekswerk.com/nl/relocation' : 'https://www.hekswerk.com/relocation';
    return Response.redirect(`${target}${url.search}`, 301);
  },
};
