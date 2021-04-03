const fs = require('fs');
const path = require('path');
const _ = require('underscore');
const counter = require('./counter');
var Promise = require('bluebird');
const readFilePromise = Promise.promisify(fs.readFile);

var items = {};

// Public API - Fix these CRUD functions ///////////////////////////////////////

exports.create = (text, callback) => {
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

exports.createAsync = Promise.promisify(exports.create);

exports.readAll = (callback) => {
  fs.readdir(exports.dataDir, (err, fileNames) => {
    if (err) {
      console.log('Error in readAll: ', err);
    }
    var data = _.map(fileNames, (text) => {

      var id = text.slice(0, 5);
      var filePath = path.join(exports.dataDir, text);
      return readFilePromise(filePath)
        .then(fileData => {
          return { id: id, text: fileData.toString()};
        });
    });
    Promise.all(data)
      .then((toDolistItem) => {
        callback(null, toDolistItem);
      })
      .catch((err) => {
        callback(err);
      });
  });

};


// exports.readAllAsync = Promise.promisify(exports.readAll);

exports.readOne = (id, callback) => {
  var filePath = path.join(exports.dataDir, `${id}.txt`);
  fs.readFile(filePath, (err, fileContent) => {
    if (err) {
      callback(new Error(`No item with id: ${id}`));
    } else {
      callback(null, { id: id, text: fileContent.toString() });
    }
  });

};
// exports.readOneAsync = Pomise.promisify(exports.readOne);

exports.update = (id, text, callback) => {

  exports.readAll((err, todoList) => {
    if (err) {
      console.log('Failed Reading the todolist: ', err);

    } else {
      var filePath = path.join(exports.dataDir, `${id}.txt`);
      var fileFound = false;

      for (var i = 0; i < todoList.length; i++) {
        if (todoList[i].id === id) {
          fileFound = true;
          fs.writeFile(filePath, text, (err) => {
            if (err) {
              callback(new Error(`File not updated: ${id}`));
            } else {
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
  var filePath = path.join(exports.dataDir, `${id}.txt`);
  fs.unlink(filePath, (err) => {
    if (err) {
      callback(new Error(`No item with id: ${id}`));
    } else {
      callback();
    }
  });
};

// Config+Initialization code -- DO NOT MODIFY /////////////////////////////////

exports.dataDir = path.join(__dirname, 'data');

exports.initialize = () => {
  if (!fs.existsSync(exports.dataDir)) {
    fs.mkdirSync(exports.dataDir);
  }
};
