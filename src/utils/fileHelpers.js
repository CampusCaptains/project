const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB

/**
 * Reads a File into a Base64 Data URL after enforcing the 4 MB limit.
 */
export function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      reject(
        new Error(
          `File "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(
            2
          )} MB. Maximum allowed size is 4 MB.`
        )
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        fileData: String(reader.result || ''),
      });
    };
    reader.onerror = () => {
      reject(new Error('Failed to read the selected file.'));
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Triggers a cross-device browser download from a Base64 Data URL.
 */
export function downloadBase64File(fileData, fileName) {
  if (!fileData) return;
  const link = document.createElement('a');
  link.href = fileData;
  link.download = fileName || 'smartcampus-file';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
