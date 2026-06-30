import { TableName } from "../types";

// Get metadata of a spreadsheet, including numeric sheetIds for batch operations
export async function getSpreadsheetMetadata(spreadsheetId: string, accessToken: string) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch spreadsheet metadata: ${response.statusText}`);
  }

  return response.json();
}

// Fetch all CMS spreadsheet sheets in a single batch call for top performance
export async function fetchCmsData(spreadsheetId: string, accessToken: string) {
  const ranges = ["Announcements!A:F", "News!A:E", "Teachers!A:D", "Gallery!A:D"];
  const rangeParams = ranges.map(r => `ranges=${encodeURIComponent(r)}`).join("&");
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchGet?${rangeParams}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch database tables: ${response.statusText}`);
  }

  const data = await response.json();
  const valueRanges = data.valueRanges || [];

  // Parse each sheet's data mapping headers to keys
  const parseSheet = <T>(values: any[][] | undefined, expectedHeaders: string[]): (T & { _rowNum: number })[] => {
    if (!values || values.length === 0) return [];
    
    const headers = values[0].map(h => String(h).trim());
    const rows: (T & { _rowNum: number })[] = [];

    for (let i = 1; i < values.length; i++) {
      const rowData = values[i];
      // Skip completely empty rows
      if (rowData.length === 0 || rowData.every(cell => cell === "")) continue;

      const obj: any = {};
      expectedHeaders.forEach(expectedHeader => {
        const headerIdx = headers.findIndex(h => h.toLowerCase() === expectedHeader.toLowerCase());
        obj[expectedHeader] = headerIdx !== -1 && rowData[headerIdx] !== undefined ? String(rowData[headerIdx]) : "";
      });
      // Attach the 1-based row number in Google Sheets
      obj._rowNum = i + 1;
      rows.push(obj);
    }
    return rows;
  };

  return {
    announcements: parseSheet<any>(valueRanges[0]?.values, ["ID", "Title", "Category", "Date", "Description", "File_URL"]),
    news: parseSheet<any>(valueRanges[1]?.values, ["ID", "Title", "Date", "Content", "Image_URL"]),
    teachers: parseSheet<any>(valueRanges[2]?.values, ["ID", "Name", "Role", "Photo_URL"]),
    gallery: parseSheet<any>(valueRanges[3]?.values, ["ID", "Title", "Category", "Image_URL"]),
  };
}

// Create a new master spreadsheet with Announcements, News, Teachers, and Gallery tabs
export async function createCmsSpreadsheet(accessToken: string): Promise<{ id: string; url: string }> {
  const url = "https://sheets.googleapis.com/v4/spreadsheets";
  const body = {
    properties: {
      title: "School_CMS_Database",
    },
    sheets: [
      { properties: { title: "Announcements" } },
      { properties: { title: "News" } },
      { properties: { title: "Teachers" } },
      { properties: { title: "Gallery" } },
    ],
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to create spreadsheet: ${response.statusText}`);
  }

  const result = await response.json();
  const spreadsheetId = result.spreadsheetId;
  const spreadsheetUrl = result.spreadsheetUrl;

  // Initialize spreadsheet headers
  const headersUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`;
  const headersBody = {
    valueInputOption: "USER_ENTERED",
    data: [
      {
        range: "Announcements!A1:F1",
        values: [["ID", "Title", "Category", "Date", "Description", "File_URL"]],
      },
      {
        range: "News!A1:E1",
        values: [["ID", "Title", "Date", "Content", "Image_URL"]],
      },
      {
        range: "Teachers!A1:D1",
        values: [["ID", "Name", "Role", "Photo_URL"]],
      },
      {
        range: "Gallery!A1:D1",
        values: [["ID", "Title", "Category", "Image_URL"]],
      },
    ],
  };

  const headersResponse = await fetch(headersUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(headersBody),
  });

  if (!headersResponse.ok) {
    throw new Error(`Failed to initialize spreadsheet headers: ${headersResponse.statusText}`);
  }

  return { id: spreadsheetId, url: spreadsheetUrl };
}

// Append a row to a sheet table
export async function appendRow(
  spreadsheetId: string,
  tableName: TableName,
  rowValues: string[],
  accessToken: string
) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${tableName}!A:A:append?valueInputOption=USER_ENTERED`;
  const body = {
    values: [rowValues],
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to append row to ${tableName}: ${response.statusText}`);
  }

  return response.json();
}

// Update a row at a specific row number (1-indexed)
export async function updateRow(
  spreadsheetId: string,
  tableName: TableName,
  rowNum: number,
  rowValues: string[],
  accessToken: string
) {
  // Map our target columns (A through F depending on table sizes)
  const lastCol = tableName === "Announcements" ? "F" : tableName === "News" ? "E" : "D";
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${tableName}!A${rowNum}:${lastCol}${rowNum}?valueInputOption=USER_ENTERED`;
  const body = {
    values: [rowValues],
  };

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to update row at line ${rowNum}: ${response.statusText}`);
  }

  return response.json();
}

// Delete a row dimension from sheet
export async function deleteRow(
  spreadsheetId: string,
  tableName: TableName,
  rowNum: number,
  accessToken: string
) {
  // First get metadata to resolve the numeric sheet ID
  const metadata = await getSpreadsheetMetadata(spreadsheetId, accessToken);
  const sheet = metadata.sheets.find((s: any) => s.properties.title === tableName);
  if (!sheet) {
    throw new Error(`Sheet with name "${tableName}" not found.`);
  }
  const sheetId = sheet.properties.sheetId;

  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`;
  const body = {
    requests: [
      {
        deleteDimension: {
          range: {
            sheetId: sheetId,
            dimension: "ROWS",
            startIndex: rowNum - 1, // 0-based inclusive
            endIndex: rowNum,       // 0-based exclusive
          },
        },
      },
    ],
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to delete row at line ${rowNum}: ${response.statusText}`);
  }

  return response.json();
}

// Drive Integration: Find or create "School_Website_Assets" folder
export async function getOrCreateAssetsFolder(accessToken: string): Promise<string> {
  const listUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    "mimeType='application/vnd.google-apps.folder' and name='School_Website_Assets' and trashed=false"
  )}`;
  
  const listResponse = await fetch(listUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!listResponse.ok) {
    throw new Error("Failed to search Google Drive for assets folder.");
  }

  const listData = await listResponse.json();
  if (listData.files && listData.files.length > 0) {
    return listData.files[0].id;
  }

  // Folder does not exist, create it
  const createUrl = "https://www.googleapis.com/drive/v3/files";
  const createBody = {
    name: "School_Website_Assets",
    mimeType: "application/vnd.google-apps.folder",
  };

  const createResponse = await fetch(createUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(createBody),
  });

  if (!createResponse.ok) {
    throw new Error(`Failed to create 'School_Website_Assets' folder: ${createResponse.statusText}`);
  }

  const createData = await createResponse.json();
  return createData.id;
}

// Drive Integration: Upload file, make it publicly viewable, and return direct view URL
export async function uploadFileToDrive(file: File, accessToken: string): Promise<string> {
  const folderId = await getOrCreateAssetsFolder(accessToken);

  // Step 1: Create empty metadata to get fileId inside correct folder
  const createUrl = "https://www.googleapis.com/drive/v3/files";
  const metadataBody = {
    name: `${Date.now()}_${file.name}`,
    parents: [folderId],
  };

  const createResponse = await fetch(createUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(metadataBody),
  });

  if (!createResponse.ok) {
    throw new Error(`Failed to initiate file metadata: ${createResponse.statusText}`);
  }

  const fileData = await createResponse.json();
  const fileId = fileData.id;

  // Step 2: Upload raw file content using PATCH /upload
  const uploadUrl = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`;
  const uploadResponse = await fetch(uploadUrl, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": file.type || "application/octet-stream",
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    throw new Error(`Failed to upload file bytes: ${uploadResponse.statusText}`);
  }

  // Step 3: Grant public read permissions so it renders correctly on public website
  const permUrl = `https://www.googleapis.com/drive/v3/files/${fileId}/permissions`;
  const permBody = {
    role: "reader",
    type: "anyone",
  };

  const permResponse = await fetch(permUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(permBody),
  });

  if (!permResponse.ok) {
    console.warn("Failed to set public view permission. File may be private.");
  }

  // Return direct stream/view URL
  // Image direct view URL standard: https://drive.google.com/uc?export=view&id={fileId}
  // Standard files (PDFs, docs) download/view: https://drive.google.com/file/d/{fileId}/view
  if (file.type.startsWith("image/")) {
    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  } else {
    return `https://drive.google.com/file/d/${fileId}/view`;
  }
}

// Drive Integration: List existing user spreadsheets to connect
export async function listUserSpreadsheets(accessToken: string): Promise<{ id: string; name: string }[]> {
  const query = "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false";
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&orderBy=name&pageSize=50`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to list spreadsheets: ${response.statusText}`);
  }

  const data = await response.json();
  return (data.files || []).map((f: any) => ({
    id: f.id,
    name: f.name,
  }));
}
