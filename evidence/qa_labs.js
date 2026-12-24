/* Original, synthetic QA practice examples. No real transaction, recipient, or service is used. */
(function (root, factory) {
  const labs = factory();
  if (typeof module === 'object' && module.exports) module.exports = labs;
  else root.QALabs = labs;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function checkout(amount, currency, email) {
    const errors = [];
    const numeric = Number(amount);
    if (String(amount).trim() === '' || !Number.isFinite(numeric) || numeric < 1 || numeric > 10000) errors.push('Amount must be between 1 and 10000.');
    if (!['PKR','USD','KWD'].includes(currency)) errors.push('Choose a supported demo currency.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Enter a valid email.');
    return { valid: errors.length === 0, errors };
  }
  function notification(channel, recipient, message) {
    const errors = [];
    const text = String(message).trim();
    if (!['email','sms'].includes(channel)) errors.push('Select a supported channel.');
    if (channel === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) errors.push('Invalid email recipient.');
    if (channel === 'sms' && !/^\+[1-9]\d{7,14}$/.test(recipient)) errors.push('Enter a phone number with country code.');
    if (text.length === 0 || text.length > 160) errors.push('Message must contain 1 to 160 characters.');
    return { valid: errors.length === 0, errors };
  }
  const transitions = { Open:['In Progress'], 'In Progress':['Open','Resolved'], Resolved:['In Progress','Closed'], Closed:[] };
  function workflow(from, to) {
    const valid = Object.prototype.hasOwnProperty.call(transitions, from) && transitions[from].includes(to);
    return { valid, errors: valid ? [] : ['This status transition is not allowed.'] };
  }
  return { checkout, notification, workflow };
});
