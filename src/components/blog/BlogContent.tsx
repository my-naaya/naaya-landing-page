"use client";

import React, { useState } from 'react';
import BlogCategories from './BlogCategories';
import BlogList from './BlogList';

const BlogContent: React.FC = () => {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    return (
        <>
            <BlogCategories selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />
            <BlogList selectedCategory={selectedCategory} />
        </>
    );
};

export default BlogContent;
