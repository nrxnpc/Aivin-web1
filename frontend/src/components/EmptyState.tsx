import React from 'react'
import { motion } from 'framer-motion'
import { RefreshCw, MapPin, Filter, Heart, Search, AlertCircle } from 'lucide-react'

interface EmptyStateProps {
  title: string
  description: string
  actionText?: string
  onAction?: () => void
  icon?: React.ReactNode
  className?: string
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon,
  className = ''
}) => {
  const defaultIcon = (
    <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
      <MapPin size={48} className="text-gray-400" />
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`flex flex-col items-center justify-center text-center p-8 ${className}`}
    >
      {icon || defaultIcon}
      
      <h3 className="text-2xl font-bold text-gray-900 mb-4 text-visible">
        {title}
      </h3>
      
      <p className="text-gray-600 mb-8 max-w-sm text-lg leading-relaxed text-visible-light">
        {description}
      </p>

      {actionText && onAction && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onAction}
          className="flex items-center gap-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-4 px-8 rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg"
        >
          <RefreshCw size={20} />
          <span className="text-lg">{actionText}</span>
        </motion.button>
      )}
    </motion.div>
  )
}

export default EmptyState