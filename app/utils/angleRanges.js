// Ideal joint angle ranges for different exercises
// All angles in degrees

export const EXERCISE_ANGLES = {
  squat: {
    // Concentric (going down)
    concentric: {
      hip: { min: 70, max: 110, ideal: 90 },
      knee: { min: 80, max: 100, ideal: 90 },
      ankle: { min: 70, max: 90, ideal: 80 },
      torso: { min: 45, max: 80, ideal: 60 }, // Torso to vertical
    },
    // Eccentric (coming up)
    eccentric: {
      hip: { min: 160, max: 180, ideal: 170 },
      knee: { min: 160, max: 180, ideal: 170 },
      ankle: { min: 85, max: 100, ideal: 90 },
      torso: { min: 0, max: 15, ideal: 5 },
    },
    // Bottom position
    bottom: {
      hip: { min: 60, max: 90, ideal: 75 },
      knee: { min: 70, max: 90, ideal: 80 },
      ankle: { min: 65, max: 85, ideal: 75 },
    }
  },

  deadlift: {
    // Starting position
    start: {
      hip: { min: 70, max: 110, ideal: 90 },
      knee: { min: 90, max: 130, ideal: 110 },
      spine: { min: 160, max: 180, ideal: 175 }, // Should be nearly straight
      shoulder_hip: { min: 10, max: 30, ideal: 20 }, // Shoulders ahead of hips
    },
    // Lockout position
    lockout: {
      hip: { min: 165, max: 180, ideal: 175 },
      knee: { min: 165, max: 180, ideal: 175 },
      spine: { min: 165, max: 180, ideal: 175 },
    }
  },

  pushup: {
    // Bottom position
    bottom: {
      elbow: { min: 45, max: 90, ideal: 70 },
      shoulder: { min: 30, max: 60, ideal: 45 }, // Elbow flare
      body_line: { min: 160, max: 180, ideal: 175 }, // Hip to shoulder line
    },
    // Top position
    top: {
      elbow: { min: 160, max: 180, ideal: 175 },
      shoulder: { min: 0, max: 30, ideal: 10 },
      body_line: { min: 165, max: 180, ideal: 175 },
    }
  },

  pullup: {
    // Bottom position (dead hang)
    bottom: {
      elbow: { min: 160, max: 180, ideal: 175 },
      shoulder: { min: 0, max: 30, ideal: 15 },
    },
    // Top position
    top: {
      elbow: { min: 45, max: 90, ideal: 70 },
      shoulder: { min: 120, max: 160, ideal: 140 }, // Shoulder flexion
    }
  },

  plank: {
    isometric: {
      elbow: { min: 75, max: 105, ideal: 90 },
      shoulder_hip: { min: 160, max: 180, ideal: 175 },
      hip_knee: { min: 165, max: 180, ideal: 175 },
    }
  }
};

// Safety thresholds that trigger STOP warnings
export const SAFETY_THRESHOLDS = {
  // Spine flexion (rounding)
  lumbar_flexion: {
    warning: 15, // degrees from neutral
    danger: 25,
    description: 'Lower back rounding'
  },
  
  // Knee valgus (knees caving in)
  knee_valgus: {
    warning: 10, // degrees inward
    danger: 15,
    description: 'Knees caving inward'
  },

  // Knee varus (knees bowing out excessively)
  knee_varus: {
    warning: 15,
    danger: 20,
    description: 'Knees bowing outward excessively'
  },

  // Excessive cervical extension
  cervical_extension: {
    warning: 20,
    danger: 30,
    description: 'Excessive neck hyperextension'
  },

  // Elbow hyperextension
  elbow_hyperextension: {
    warning: 3,
    danger: 5,
    description: 'Elbow hyperextension'
  },

  // Shoulder internal rotation under load
  shoulder_internal_rotation: {
    warning: 15,
    danger: 10, // Lower is worse for this one
    description: 'Excessive shoulder internal rotation'
  },

  // Asymmetry between left and right
  bilateral_asymmetry: {
    warning: 10, // degrees difference
    danger: 15,
    description: 'Significant left-right asymmetry'
  }
};

// MediaPipe keypoint names for reference
export const MEDIAPIPE_KEYPOINTS = {
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4,
  RIGHT_EYE: 5,
  RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  MOUTH_LEFT: 9,
  MOUTH_RIGHT: 10,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_PINKY: 17,
  RIGHT_PINKY: 18,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20,
  LEFT_THUMB: 21,
  RIGHT_THUMB: 22,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32
};

// Exercise detection patterns
export const EXERCISE_PATTERNS = {
  squat: {
    required_keypoints: ['hip', 'knee', 'ankle', 'shoulder'],
    movement_axis: 'vertical',
    primary_joints: ['hip', 'knee'],
    indicators: {
      hip_movement: { min: 30, max: 120 }, // Hip angle change
      knee_movement: { min: 30, max: 120 },
    }
  },
  
  deadlift: {
    required_keypoints: ['hip', 'knee', 'ankle', 'shoulder', 'wrist'],
    movement_axis: 'vertical',
    primary_joints: ['hip', 'knee'],
    indicators: {
      hip_hinge: true,
      hands_below_hips: true,
    }
  },

  pushup: {
    required_keypoints: ['shoulder', 'elbow', 'wrist', 'hip'],
    movement_axis: 'vertical',
    orientation: 'prone',
    primary_joints: ['elbow', 'shoulder'],
    indicators: {
      body_horizontal: true,
      elbow_flexion: { min: 45, max: 90 },
    }
  },

  pullup: {
    required_keypoints: ['shoulder', 'elbow', 'wrist', 'hip'],
    movement_axis: 'vertical',
    orientation: 'hanging',
    primary_joints: ['elbow', 'shoulder'],
    indicators: {
      hands_above_shoulders: true,
      vertical_pull: true,
    }
  },

  plank: {
    required_keypoints: ['shoulder', 'elbow', 'hip', 'knee', 'ankle'],
    movement_axis: 'none',
    orientation: 'prone',
    primary_joints: ['shoulder', 'hip'],
    indicators: {
      isometric: true,
      body_horizontal: true,
    }
  }
};
