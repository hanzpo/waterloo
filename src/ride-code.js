export const trainCode = 4096;
export const rideLimit = trainCode + 64;
export const busCode = (line, car) => line * 256 + car;

export const limeCode = 10000;
export const bikeCode = 20000;
export const boardLimit = 30000;

// Cars on the roads. The line of a car is a tour of the town.
export const firstCar = 65536;
export const carCode = (tour, car) => firstCar + tour * 256 + car;
export const lastCar = firstCar + 512 * 256;
export const roadCode = (code) =>
  Number.isInteger(code) &&
  ((code >= 0 && code < trainCode) || (code >= firstCar && code < lastCar));
