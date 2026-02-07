'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
    AlertTriangle,
    CheckCircle,
    XCircle,
    Activity,
    TrendingUp,
    Shield
} from 'lucide-react';

/**
 * Feedback panel showing real-time form analysis
 */
export default function FormFeedbackPanel({ feedback, exercise }) {
    if (!feedback) {
        return (
            <div className="card-premium">
                <div className="text-center py-12">
                    <Activity className="w-16 h-16 mx-auto mb-4 text-gray-600 opacity-50" />
                    <p className="text-gray-500">Waiting for pose detection...</p>
                </div>
            </div>
        );
    }

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'high': return 'text-red-500 bg-red-500/20 border-red-500';
            case 'medium': return 'text-yellow-500 bg-yellow-500/20 border-yellow-500';
            case 'low': return 'text-blue-500 bg-blue-500/20 border-blue-500';
            default: return 'text-gray-500 bg-gray-500/20 border-gray-500';
        }
    };

    const getSeverityIcon = (severity) => {
        switch (severity) {
            case 'high': return <XCircle className="w-5 h-5" />;
            case 'medium': return <AlertTriangle className="w-5 h-5" />;
            default: return <Activity className="w-5 h-5" />;
        }
    };

    const getRecommendationColor = (recommendation) => {
        switch (recommendation) {
            case 'stop': return 'from-red-600 to-red-700';
            case 'modify': return 'from-yellow-600 to-orange-600';
            case 'continue': return 'from-green-600 to-emerald-600';
            default: return 'from-gray-600 to-gray-700';
        }
    };

    const hasErrors = feedback.mistakes && feedback.mistakes.length > 0;

    return (
        <div className="space-y-4">
            {/* Stop Warning */}
            <AnimatePresence>
                {feedback.stop_warning && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="p-6 bg-gradient-to-r from-red-600 to-red-700 rounded-2xl border-2 border-red-400 shadow-glow"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <Shield className="w-8 h-8 text-white animate-pulse" />
                            <h3 className="text-xl font-bold text-white">⚠️ STOP IMMEDIATELY</h3>
                        </div>
                        <p className="text-white text-lg font-medium">
                            Dangerous movement pattern detected!
                        </p>
                        {feedback.risks && feedback.risks.length > 0 && (
                            <div className="mt-3 p-3 bg-white/20 rounded-lg">
                                <p className="text-white text-sm font-medium">
                                    {feedback.risks.join(', ')}
                                </p>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Exercise Info */}
            <div className="card-premium">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-xl font-bold gradient-text capitalize">
                            {exercise || feedback.exercise || 'Unknown'}
                        </h3>
                        {feedback.detected_phase && (
                            <p className="text-sm text-gray-400 capitalize">
                                Phase: {feedback.detected_phase}
                            </p>
                        )}
                    </div>

                    <motion.div
                        animate={{
                            scale: hasErrors ? [1, 1.1, 1] : 1,
                            rotate: hasErrors ? [0, 5, -5, 0] : 0
                        }}
                        transition={{ duration: 0.5, repeat: hasErrors ? Infinity : 0, repeatDelay: 2 }}
                        className={`p-3 rounded-full ${feedback.stop_warning
                                ? 'bg-red-500/20'
                                : hasErrors
                                    ? 'bg-yellow-500/20'
                                    : 'bg-green-500/20'
                            }`}
                    >
                        {feedback.stop_warning ? (
                            <XCircle className="w-8 h-8 text-red-500" />
                        ) : hasErrors ? (
                            <AlertTriangle className="w-8 h-8 text-yellow-500" />
                        ) : (
                            <CheckCircle className="w-8 h-8 text-green-500" />
                        )}
                    </motion.div>
                </div>

                {/* Form Status */}
                {!hasErrors && !feedback.stop_warning && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-4 bg-green-500/20 rounded-xl border border-green-500/30"
                    >
                        <p className="text-green-400 font-medium flex items-center gap-2">
                            <CheckCircle className="w-5 h-5" />
                            Perfect form! Keep it up!
                        </p>
                    </motion.div>
                )}
            </div>

            {/* Mistakes */}
            {feedback.mistakes && feedback.mistakes.length > 0 && (
                <div className="card-premium">
                    <h4 className="text-lg font-bold mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        Form Issues
                    </h4>
                    <div className="space-y-2">
                        {feedback.mistakes.map((mistake, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className={`p-3 rounded-xl border-2 ${getSeverityColor(mistake.severity)}`}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="mt-0.5">
                                        {getSeverityIcon(mistake.severity)}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium">{mistake.error}</p>
                                        {mistake.affected_joints && mistake.affected_joints.length > 0 && (
                                            <p className="text-xs opacity-75 mt-1 capitalize">
                                                Affects: {mistake.affected_joints.join(', ')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Angle Corrections */}
            {feedback.angle_corrections && feedback.angle_corrections.length > 0 && (
                <div className="card-premium">
                    <h4 className="text-lg font-bold mb-3 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-500" />
                        Corrections
                    </h4>
                    <div className="space-y-3">
                        {feedback.angle_corrections.map((correction, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="p-4 glass rounded-xl hover:glass-strong transition-all"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-bold capitalize text-accent">
                                        {correction.joint}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        {typeof correction.current_angle === 'number' && (
                                            <>
                                                <span className="text-sm text-red-400">
                                                    {correction.current_angle}°
                                                </span>
                                                <span className="text-gray-600">→</span>
                                                <span className="text-sm text-green-400">
                                                    {correction.ideal_range ?
                                                        `${correction.ideal_range[0]}-${correction.ideal_range[1]}°`
                                                        : 'ideal'}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <p className="text-sm text-gray-300">
                                    {correction.correction}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recommendation */}
            <motion.div
                className={`p-5 rounded-2xl bg-gradient-to-r ${getRecommendationColor(feedback.final_recommendation)} shadow-glow`}
                animate={{
                    scale: feedback.stop_warning ? [1, 1.02, 1] : 1
                }}
                transition={{ duration: 1, repeat: feedback.stop_warning ? Infinity : 0 }}
            >
                <div className="text-center">
                    <p className="text-white text-lg font-bold uppercase tracking-wider">
                        {feedback.final_recommendation === 'stop' && '🛑 STOP'}
                        {feedback.final_recommendation === 'modify' && '⚠️ MODIFY FORM'}
                        {feedback.final_recommendation === 'continue' && '✅ CONTINUE'}
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
