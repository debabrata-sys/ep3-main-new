const axios = require('axios');

const payload = {
  colid: 100500,
  name: "MG Science",
  user: "adminall@mgscience.ac.in",
  studentname: "Dummy Student",
  regno: "REG7879877",
  amount: "525",
  email: "dummystud@mgscience.ac.in",
  phone: "8270099757",
  gatewayname: "ICICI",
  accountno: "6778990987ICICI",
  paymenttype: "FEE",
  paymentpurpose: "Exam. & Stationery Fee",
  semester: "1",
  academicyear: "2026-27"
};

async function testInitiate() {
  try {
    console.log("Sending payload to peoplesuniversity.azurewebsites.net...");
    const res = await axios.post('https://peoplesuniversity.azurewebsites.net/api/v2/icicigatewayds/initiate', payload);
    console.log("STATUS:", res.status);
    console.log("RESPONSE DATA:", JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error("ERROR:", err.response ? {
      status: err.response.status,
      data: err.response.data
    } : err.message);
  }
}

testInitiate();
