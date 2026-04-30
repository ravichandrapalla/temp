const extractBaseRole = (roleString) => {
  if (!roleString) return null;

  const upperRole = roleString.toUpperCase();

  // Check for STQC first (exact match)
  if (upperRole === "STQC") return "STQC";

  // Check for ADMIN (any role containing Admin)
  if (upperRole.includes("ADMIN")) {
    // Check if it's IGQA ADMIN specifically
    if (upperRole.includes("IGQA")) return "IGQA ADMIN";
    return "ADMIN";
  }

  // Check for INCHARGE (any role containing Incharge)
  if (upperRole.includes("INCHARGE")) {
    // Check if it's IGQA INCHARGE
    if (upperRole.includes("IGQA INCHARGE")) {
      return "IGQA INCHARGE";
    }
    // Check if it's IG INCHARGE
    if (upperRole.includes("IG INCHARGE")) {
      return "IG INCHARGE";
    }
    return "INCHARGE";
  }

  // Check for OPERATOR (any role containing Operator)
  if (upperRole.includes("OPERATOR")) return "OPERATOR";

  // Default return as is if no pattern matches
  return roleString;
};

// Get priority of a role (lower number = higher priority)
const getRolePriority = (role) => {
  const baseRole = extractBaseRole(role);

  const priorityMap = {
    ADMIN: 1,
    "IGQA ADMIN": 2,
    INCHARGE: 3,
    "IG INCHARGE": 3,
    "IGQA INCHARGE": 3,
    OPERATOR: 4,
    STQC: 5,
  };

  return priorityMap[baseRole] || 999;
};

// Find the higher role from an array of role strings
export const findHigherRole = (roles) => {
  if (!roles || roles.length === 0) return null;

  let highestRole = null;
  let highestPriority = 999;

  roles.forEach((role) => {
    const priority = getRolePriority(role);

    if (priority < highestPriority) {
      highestPriority = priority;
      highestRole = extractBaseRole(role);
    }
  });

  return highestRole;
};

// Check if logged-in user can change target user's password
export const checkPasswordChangePermission = (loggedInRoles, targetRoles) => {
  if (!loggedInRoles || loggedInRoles.length === 0) {
    return {
      canChange: false,
      message: "Logged-in user has no roles assigned",
      loggedInHigherRole: null,
      targetHigherRole: null,
    };
  }

  if (!targetRoles || targetRoles.length === 0) {
    return {
      canChange: false,
      message: "Target user has no roles assigned",
      loggedInHigherRole: findHigherRole(loggedInRoles),
      targetHigherRole: null,
    };
  }

  const loggedInHigherRole = findHigherRole(loggedInRoles);
  const targetHigherRole = findHigherRole(targetRoles);

  // Permission rules:
  // 1. ADMIN can change anyone
  if (loggedInHigherRole === "ADMIN") {
    return {
      canChange: true,
      message: "Admin has permission to change any password",
      loggedInHigherRole,
      targetHigherRole,
    };
  }

  // 2. IGQA ADMIN can change IGQA ADMIN, IG INCHARGE, and IGQA INCHARGE
  if (loggedInHigherRole === "IGQA ADMIN") {
    const allowedTargets = ["IGQA ADMIN", "IG INCHARGE", "IGQA INCHARGE"];

    if (allowedTargets.includes(targetHigherRole)) {
      return {
        canChange: true,
        message: "IGQA Admin has permission to change this password",
        loggedInHigherRole,
        targetHigherRole,
      };
    } else {
      return {
        canChange: false,
        message: `IGQA Admin cannot change ${targetHigherRole}'s password`,
        loggedInHigherRole,
        targetHigherRole,
      };
    }
  }

  // 3. INCHARGE can change INCHARGE and OPERATOR (cannot change higher roles)
  if (loggedInHigherRole.includes("INCHARGE")) {
    if (
      targetHigherRole === "ADMIN" ||
      targetHigherRole === "IGQA ADMIN" ||
      targetHigherRole === "STQC"
    ) {
      return {
        canChange: false,
        message: `Incharge cannot change ${targetHigherRole}'s password`,
        loggedInHigherRole,
        targetHigherRole,
      };
    }

    return {
      canChange: true,
      message: "Incharge has permission to change this password",
      loggedInHigherRole,
      targetHigherRole,
    };
  }

  // 5. OPERATOR and STQC cannot change anyone
  if (loggedInHigherRole === "OPERATOR" || loggedInHigherRole === "STQC") {
    return {
      canChange: false,
      message: `${loggedInHigherRole} does not have permission to change passwords`,
      loggedInHigherRole,
      targetHigherRole,
    };
  }

  // Default fallback
  return {
    canChange: false,
    message: "No permission to change password",
    loggedInHigherRole,
    targetHigherRole,
  };
};
