const handleOutput = (formObject: any) => {
  Logger.log(formObject);
  return true;
};

global.handleOutput = handleOutput;
