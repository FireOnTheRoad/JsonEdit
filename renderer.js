const { ipcRenderer } = require('electron');
const JSONEditor = require('jsoneditor');

let editor;
let currentFilePath = null;

function initEditor() {
  const container = document.getElementById('jsoneditor');
  const options = {
    mode: 'tree',
    modes: ['tree', 'view', 'form', 'code'],
    onError: (err) => {
      alert(`JSON Error: ${err.toString()}`);
    }
  };
  editor = new JSONEditor(container, options);

  document.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();

    for (const file of e.dataTransfer.files) {
      const filePath = file.path;
      currentFilePath = filePath;
      loadFile(filePath);
      return;
    }
  });

  document.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  document.getElementById('save-btn').addEventListener('click', () => {
    saveFile();
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      saveFile();
    }
  });
}

function loadFile(filePath) {
  const fs = require('fs');
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      alert(`Error reading file: ${err.message}`);
      return;
    }

    try {
      const json = JSON.parse(data);
      editor.set(json);
    } catch (err) {
      alert(`Invalid JSON: ${err.message}`);
    }
  });
}

function saveFile() {
  if (!currentFilePath) {
    alert('No file loaded to save.');
    return;
  }

  const json = editor.get();
  ipcRenderer.send('save-file', {
    filePath: currentFilePath,
    content: JSON.stringify(json, null, 2)
  });
}

ipcRenderer.on('save-success', () => {
  alert('File saved successfully!');
});

ipcRenderer.on('save-error', (event, error) => {
  alert(`Error saving file: ${error}`);
});

window.onload = initEditor;