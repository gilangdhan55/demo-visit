
export function generateDemoCode(picSales, demoDate) {
    const now = new Date();
 
    let pic = picSales || "UNKNOWN";
    pic = pic.replace(/\s+/g, "");   
    pic = pic.toUpperCase();  
    pic = pic.replace(/[^A-Z0-9]/g, "");  
 
    const monthNames = ["JAN","FEB","MAR","APR","MEI","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
    const month = monthNames[now.getMonth()];
    const year  = now.getFullYear();
 
    const dd    = String(now.getDate()).padStart(2, "0");
    const mm    = String(now.getMonth() + 1).padStart(2, "0");
    const yy    = String(now.getFullYear()).slice(-2);
    const hh    = String(now.getHours()).padStart(2, "0");
    const min   = String(now.getMinutes()).padStart(2, "0");
    const ss    = String(now.getSeconds()).padStart(2, "0");

    const createdAt = `${dd}${mm}${yy}${hh}${min}${ss}`;

    // --- Format demo_date ---
    const dt = new Date(demoDate);
    const dd2 = String(dt.getDate()).padStart(2, "0");
    const mm2 = String(dt.getMonth() + 1).padStart(2, "0");
    const yyyy2 = dt.getFullYear();
    const demoDateFormatted = `${dd2}${mm2}${yyyy2}`;

    return `${pic.substr(0,2)}/${month}/${year}/${demoDateFormatted}/${createdAt}`;
}

// yyyy-mm-dd
export const isValidDate = (d) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  !isNaN(new Date(d).getTime()) &&
  d === new Date(d).toISOString().slice(0, 10);