const fs = require('fs');
const path = require('path');
const _ = require('underscore');
const counter = require('./counter');

var items = {};

// Public API - Fix these CRUD functions ///////////////////////////////////////

exports.create = (text, callback) => {
  // items[id] = text;
  counter.getNextUniqueId((err, id) => {
    if (err) {
      console.log('within getNextUniqueId:', err);
    } else {
      var filePath = path.join(exports.dataDir, `${id}.txt`);
      fs.writeFile(filePath, text, (err) => {
        if (err) {
          console.log('within writeFile:', err);
        } else {
          callback(null, { id, text });
        }
      });
    }
  });
};

exports.readAll = (callback) => {
  fs.readdir(exports.dataDir, (err, fileNames) => {
    if (err) {
      console.log('Error in readAll: ', err);
    } else {
      var data = _.map(fileNames, (text) => {
        text = text.slice(0, 5);
        return { id: text, text: text };
      });
      callback(null, data);
    }
  });
};

exports.readOne = (id, callback) => {
  // var text = items[id];
  var filePath = path.join(exports.dataDir, `${id}.txt`);
  fs.readFile(filePath, (err, fileContent) => {
    if (err) {
      callback(new Error(`No item with id: ${id}`));
    } else {
      console.log('fileContent buffer to string: ', fileContent.toString());
      callback(null, { id: id, text: fileContent.toString() });
    }
  });

};

exports.update = (id, text, callback) => {
  // var item = items[id];
  // if (!item) {
  //   callback(new Error(`No item with id: ${id}`));
  // } else {
  //   items[id] = text;
  //   callback(null, { id, text });
  // }

  // exports.readAll()
  exports.readAll((err, todoList) => {
    if (err) {
      console.log('Failed Reading the todolist: ', err);

    } else {
      console.log('Reading the todolist: ', todoList);
      var filePath = path.join(exports.dataDir, `${id}.txt`);
      var fileFound = false;

      for (var i = 0; i < todoList.length; i++) {
        if (todoList[i].id === id) {
          fileFound = true;
          fs.writeFile(filePath, text, (err) => {
            if (err) {
              callback(new Error(`File not updated: ${id}`));
            } else {
              console.log('id: ', id);
              console.log('text: ', text);
              callback(null, { id: id, text: text });
            }
          });
        }
      }
      if (!fileFound) {
        callback(new Error(`No item with id: ${id}`));
      }
    }
  });

};



exports.delete = (id, callback) => {
  var item = items[id];
  delete items[id];
  if (!item) {
    // report an error if item not found
    callback(new Error(`No item with id: ${id}`));
  } else {
    callback();
  }
};

// Config+Initialization code -- DO NOT MODIFY /////////////////////////////////

exports.dataDir = path.join(__dirname, 'data');

exports.initialize = () => {
  if (!fs.existsSync(exports.dataDir)) {
    fs.mkdirSync(exports.dataDir);
  }
};
