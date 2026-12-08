import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import ep1 from "../api/ep1";
import global1 from "../pages/global1";

const formatMoney = (value) => `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;

const escapeHtml = (value) => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

const pick = (...values) => values.find((value) => value !== undefined && value !== null && value !== "") || "";

const getAmount = (fee) => Number(pick(fee.amount, fee.debit, fee.feeamount, fee.total, fee.payableamount, 0));

const normalizeFeeName = (fee) => pick(fee.feeeitem, fee.feeitem, fee.particulars, fee.description, fee.feename, "Fee");

const resolveAssetUrl = (url) => {
  if (!url) return "";
  if (/^(https?:)?\/\//i.test(url) || /^data:/i.test(url)) return url;
  const baseUrl = (ep1.defaults.baseURL || window.location.origin).replace(/\/$/, "");
  return `${baseUrl}/${String(url).replace(/^\/+/, "")}`;
};

const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onloadend = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

const imageUrlToDataUrl = async (url) => {
  if (!url || /^data:/i.test(url)) return url;

  // Determine if URL is cross-origin
  const isExternal = /^https?:\/\//i.test(url) && !url.includes(window.location.hostname);

  if (!isExternal) {
    // 1. Local/Backend URL: Try to fetch directly
    try {
      const res = await fetch(url);
      if (res.ok) {
        const blob = await res.blob();
        return await blobToDataUrl(blob);
      }
    } catch (err) {}

    // Fallback to API client in case the URL requires backend auth cookies
    try {
      const res = await ep1.get(url, { responseType: "blob" });
      return await blobToDataUrl(res.data);
    } catch(err) {}
  } else {
    // 2. External URL: ALWAYS proxy first to prevent noisy unsuppressable browser CORS errors
    try {
      const proxyUrl1 = `https://wsrv.nl/?url=${encodeURIComponent(url)}`;
      const res1 = await fetch(proxyUrl1);
      if (res1.ok) {
        const blob1 = await res1.blob();
        return await blobToDataUrl(blob1);
      }
    } catch (err) {}

    // 3. Try corsproxy.io fallback
    try {
      const proxyUrl2 = `https://corsproxy.io/?${encodeURIComponent(url)}`;
      const res2 = await fetch(proxyUrl2);
      if (res2.ok) {
        const blob2 = await res2.blob();
        return await blobToDataUrl(blob2);
      }
    } catch (err) {}
  }

  // 4. Ultimate Fallback: return URL as-is
  return url;
};



const waitForImages = async (root) => {
  const images = Array.from(root.querySelectorAll("img"));
  await Promise.all(images.map((img) => {
    if (img.complete) return Promise.resolve();
    return new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
      setTimeout(resolve, 3000);
    });
  }));
};

const fetchInstitutionByColid = async (colid) => {
  if (!colid) return {};
  try {
    const res = await ep1.get("/api/v2/checkinstitutionsds", {
      params: { colid },
    });
    return res.data.data?.institutions?.[0] || {};
  } catch (err) {
    return {};
  }
};

const generateAdmissionLetterPDF = async (student = {}) => {
  const name = pick(student.name, student.fullName, student.studentname, "Student Name");
  const regno = pick(student.regno, "N/A");
  const email = pick(student.email, student.username, student.userId, "student@example.com");
  const phone = pick(student.phone, student.mobileNo, student.mobile, "");
  const address = pick(student.address, student.permanentAddress?.addressLine1, student.correspondenceAddress?.addressLine1, "Not Provided");
  const programName = pick(student.programname, student.program, student.course_interested, "");
  const programcode = pick(student.programcode, student.coursecode, programName, "Selected Program");
  const department = pick(student.department, student.school, "");
  const admissionyear = pick(student.admissionyear, student.academicYear, new Date().getFullYear().toString());
  const semester = pick(student.semester, "1");
  const section = pick(student.section, "A");
  const feeType = pick(student.feeType, "Provisional Fee");
  const feeItems = Array.isArray(student.feeItems) ? student.feeItems : [];
  const fetchedInstitution = await fetchInstitutionByColid(student.colid);
  const institution = { ...fetchedInstitution, ...(student.institution || {}) };
  const institutionName = pick(institution.institutionname, institution.name, "Institution Name");
  const institutionAddress = pick(institution.address, institution.fulladdress, "Institution Address");
  
  // Use global1.logo as the highest priority, then fallback to institution object fields
  const rawLogoUrl = pick(global1.logo, institution.logo, institution.logolink, institution.logoUrl, institution.logo_url);
  // If global1.logo is a relative path (starts with /), resolve it against window.location.origin to keep it on the frontend
  const institutionLogoUrl = (rawLogoUrl && rawLogoUrl.startsWith("/") && !rawLogoUrl.startsWith("//")) 
    ? `${window.location.origin}${rawLogoUrl}` 
    : resolveAssetUrl(rawLogoUrl);
    
  // Convert to Base64 so html2canvas doesn't throw a CORS error during PDF generation
  const institutionLogo = await imageUrlToDataUrl(institutionLogoUrl);
    
  const institutionPhone = pick(institution.phone, institution.mobile, institution.contact);
  const institutionEmail = pick(institution.email, institution.mail);
  const institutionWebsite = pick(institution.website, institution.weburl);
  const authorizedSignatory = student.authorizedSignatory || {};
  const academicYear = String(admissionyear).includes("-")
    ? admissionyear
    : `${admissionyear}-${Number(admissionyear) + 1}`;
  const totalFee = feeItems.reduce((sum, fee) => sum + getAmount(fee), 0);
  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const referenceNo = pick(student.referenceNo, `PA/${String(academicYear).replace("/", "-")}/${regno !== "N/A" ? regno : Date.now()}`);

  const feeRows = feeItems.length ? feeItems.map((fee, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHtml(normalizeFeeName(fee))}</td>
      <td>${escapeHtml(pick(fee.feegroup, fee.group, fee.category, "-"))}</td>
      <td style="text-align:right;">${formatMoney(getAmount(fee))}</td>
    </tr>
  `).join("") : `
    <tr>
      <td colspan="4" style="text-align:center; color:#64748b;">No fee details available.</td>
    </tr>
  `;

  const isDataUrl = /^data:/i.test(institutionLogo);
  const crossOriginAttr = !isDataUrl && institutionLogo ? 'crossorigin="anonymous"' : '';

  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.left = "-10000px";
  wrapper.style.top = "0";
  wrapper.style.width = "794px";
  wrapper.style.background = "#ffffff";
  wrapper.innerHTML = `
    <div style="width:794px; min-height:1123px; padding:32px; box-sizing:border-box; font-family: Arial, Helvetica, sans-serif; color:#111827; background:#ffffff;">
      <div style="min-height:1059px; border:2px solid #0f4c81; padding:26px 30px; box-sizing:border-box; position:relative;">
        <div style="display:flex; gap:18px; align-items:center; border-bottom:3px double #0f4c81; padding-bottom:16px;">
          <div style="width:92px; height:92px; display:flex; align-items:center; justify-content:center;">
            ${institutionLogo ? `<img src="${escapeHtml(institutionLogo)}" ${crossOriginAttr} style="max-width:92px; max-height:92px; object-fit:contain;" />` : ""}
          </div>
          <div style="flex:1; text-align:center;">
            <div style="font-size:24px; line-height:1.2; font-weight:800; color:#0f4c81; text-transform:uppercase;">${escapeHtml(institutionName)}</div>
            <div style="font-size:12.5px; line-height:1.45; color:#374151; margin-top:6px;">${escapeHtml(institutionAddress)}</div>
            <div style="font-size:11.5px; color:#4b5563; margin-top:5px;">
              ${[institutionPhone, institutionEmail, institutionWebsite].filter(Boolean).map(escapeHtml).join(" | ")}
            </div>
          </div>
        </div>

        <div style="text-align:center; margin-top:18px;">
          <div style="display:inline-block; border:1px solid #0f4c81; padding:8px 24px; font-size:17px; font-weight:800; letter-spacing:.04em; color:#0f4c81;">
            PROVISIONAL ADMISSION LETTER
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; margin-top:20px; font-size:12.5px;">
          <div><strong>Ref. No.:</strong> ${escapeHtml(referenceNo)}</div>
          <div><strong>Date:</strong> ${escapeHtml(today)}</div>
        </div>

        <div style="margin-top:22px; font-size:13.5px; line-height:1.65;">
          <div><strong>To,</strong></div>
          <div>${escapeHtml(name)}</div>
          <div>${escapeHtml(address)}</div>
          <div>${escapeHtml(email)}${phone ? ` | ${escapeHtml(phone)}` : ""}</div>
        </div>

        <div style="margin-top:18px; font-size:14px; line-height:1.75; text-align:justify;">
          <p><strong>Subject:</strong> Provisional admission confirmation for Academic Year ${escapeHtml(academicYear)}</p>
          <p>Dear ${escapeHtml(String(name).split(" ")[0] || "Student")},</p>
          <p>We are pleased to inform you that you have been provisionally admitted to <strong>${escapeHtml(programcode)}</strong>${department ? ` under <strong>${escapeHtml(department)}</strong>` : ""} for the academic year <strong>${escapeHtml(academicYear)}</strong>, subject to document verification, payment completion, and compliance with institutional rules.</p>
        </div>

        <table style="width:100%; border-collapse:collapse; margin-top:16px; font-size:12.5px;">
          <tbody>
            ${[
              ["Student Name", name],
              ["Registration No.", regno],
              ["User ID", email],
              ["Email", email],
              ["Program / Course", programcode],
              ["Academic Year", academicYear],
              ["Semester", semester],
              ["Section", section],
              ["Fee Type", feeType],
            ].map(([label, value]) => `
              <tr>
                <td style="width:30%; border:1px solid #cbd5e1; padding:8px; background:#f1f5f9; font-weight:700;">${escapeHtml(label)}</td>
                <td style="border:1px solid #cbd5e1; padding:8px;">${escapeHtml(value)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <div style="margin-top:18px; font-size:14px; font-weight:800; color:#0f4c81;">Fee Details</div>
        <table style="width:100%; border-collapse:collapse; margin-top:8px; font-size:12.5px;">
          <thead>
            <tr style="background:#0f4c81; color:#ffffff;">
              <th style="width:48px; border:1px solid #0f4c81; padding:8px; text-align:left;">#</th>
              <th style="border:1px solid #0f4c81; padding:8px; text-align:left;">Fee Particular</th>
              <th style="width:150px; border:1px solid #0f4c81; padding:8px; text-align:left;">Group</th>
              <th style="width:130px; border:1px solid #0f4c81; padding:8px; text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${feeRows}
            <tr>
              <td colspan="3" style="border:1px solid #cbd5e1; padding:9px; text-align:right; font-weight:800;">Total Fee</td>
              <td style="border:1px solid #cbd5e1; padding:9px; text-align:right; font-weight:800;">${formatMoney(totalFee)}</td>
            </tr>
          </tbody>
        </table>

        <div style="margin-top:18px; font-size:13px; line-height:1.7; text-align:justify;">
          <p>This provisional admission is valid subject to successful verification of original documents and payment of the applicable fee. The institution reserves the right to cancel the admission if any information or document is found incorrect.</p>
          <p>Please keep this letter safely for future academic and administrative reference.</p>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:54px; font-size:12.5px;">
          <div>
            <div style="width:130px; height:54px; border:1px dashed #94a3b8; display:flex; align-items:center; justify-content:center; color:#64748b;">Institution Seal</div>
          </div>
          <div style="text-align:center; min-width:230px;">
            <div style="border-top:1px solid #111827; padding-top:8px; font-weight:800;">${escapeHtml(pick(authorizedSignatory.name, "Authorized Signatory"))}</div>
            <div style="color:#4b5563; margin-top:3px;">${escapeHtml(pick(authorizedSignatory.designation, "Admissions Office"))}</div>
            <div style="color:#4b5563; margin-top:3px;">${escapeHtml(institutionName)}</div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(wrapper);
  try {
    await waitForImages(wrapper);
    const canvas = await html2canvas(wrapper.firstElementChild, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
      windowWidth: 794,
      windowHeight: 1123,
    });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    pdf.addImage(imgData, "PNG", 0, 0, pageWidth, pageHeight);
    pdf.save(`Provisional_Admission_Letter_${String(regno || name).replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`);
  } finally {
    document.body.removeChild(wrapper);
  }
};

export default generateAdmissionLetterPDF;
