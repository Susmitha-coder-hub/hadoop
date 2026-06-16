import React from 'react';

const SkeletonLoader = ({ className, count = 1 }) => {
  return (
    <>
      {[...Array(count)].map((_, i) => (
        <div 
          key={i}
          className={`animate-pulse bg-text-secondary/10 rounded-lg ${className}`}
        />
      ))}
    </>
  );
};

export default SkeletonLoader;
