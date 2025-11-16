import cors from "cors"; 
// Middleware utama (gabungan)
export default [
  cors(),
  function logRequest(req, res, next) { 
    const now = new Date();  
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");

    const formatted = `${dd}-${mm}-${yyyy} ${hh}:${min}`;


    console.log(`[${req.method}] ${req.url} ${formatted}`);
    next();
  }
];