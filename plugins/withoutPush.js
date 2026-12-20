// Lamplight only schedules local reminders (the weekly report), never remote pushes,
// so the push entitlement that expo-notifications adds is removed.
const { withEntitlementsPlist } = require('expo/config-plugins');
module.exports = config => withEntitlementsPlist(config, c => { delete c.modResults['aps-environment']; return c; });
