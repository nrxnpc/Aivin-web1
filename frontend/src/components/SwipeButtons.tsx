import React from 'react'
import { motion } from 'framer-motion'
import { X, Heart, Info } from 'lucide-react'

interface SwipeButtonsProps {
  onDislike: () => void
  onLike: () => void
  onInfo: () => void
  disabled?: boolean
}

const SwipeButtons: React.FC<SwipeButtonsProps> = ({
  onDislike,
  onLike, 
  onInfo,
  disabled = false
}) => {
  return (
    <div className="flex items-center justify-center gap-8 px-6 py-4">
      {/* Dislike Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onDislike}
        disabled={disabled}
        className="w-16 h-16 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center shadow-lg border-2 border-red-200 disabled:opacity-50 disabled:cursor-not-allowed hover:from-red-200 hover:to-red-300 transition-all"
      >
        <X size={28} className="text-red-500" />
      </motion.button>

      {/* Info Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onInfo}
        disabled={disabled}
        className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center shadow-lg border-2 border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-200 hover:to-blue-300 transition-all"
      >
        <Info size={28} className="text-blue-500" />
      </motion.button>

      {/* Like Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onLike}
        disabled={disabled}
        className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center shadow-lg border-2 border-green-200 disabled:opacity-50 disabled:cursor-not-allowed hover:from-green-200 hover:to-green-300 transition-all"
      >
        <Heart size={28} className="text-green-500" />
      </motion.button>
    </div>
  )
}

export default SwipeButtons