import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { getArticles, getCategories, getArticleById } from '../services/api';
import { t } from '../utils/i18n';


// Demo articles for fallback
const DEMO_ARTICLES = [
  { id: '1', title: 'Getting Started with Maize Farming in Zimbabwe', category: 'crops', crop_types: ['maize'], image_url: 'https://images.unsplash.com/photo-1601593768498-bda29cbfcf01?w=400', views: 245 },
  { id: '2', title: 'Tomato Growing Guide: From Seedbed to Harvest', category: 'crops', crop_types: ['tomato'], image_url: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400', views: 189 },
  { id: '3', title: "Understanding Soil Health: A Zimbabwean Farmer's Guide", category: 'soil', crop_types: ['maize', 'tomato'], image_url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400', views: 312 },
  { id: '4', title: 'Integrated Pest Management for Smallholder Farms', category: 'pests', crop_types: ['maize', 'tomato'], image_url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400', views: 167 },
  { id: '5', title: 'Water-Smart Farming: Irrigation Techniques', category: 'irrigation', crop_types: ['maize', 'tomato'], image_url: 'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?w=400', views: 198 },
  { id: '6', title: 'Climate-Smart Agriculture: Adapting to Changing Weather', category: 'climate', crop_types: ['maize', 'soybean'], image_url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400', views: 276 },
  { id: '7', title: 'Post-Harvest Handling: Reducing Losses', category: 'post-harvest', crop_types: ['maize', 'wheat'], image_url: 'https://images.unsplash.com/photo-1595855759920-86582396756a?w=400', views: 145 },
  { id: '8', title: 'Understanding Fertilizer: NPK and What Your Crops Need', category: 'soil', crop_types: ['maize', 'tomato', 'wheat'], image_url: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400', views: 223 }
];

const DEMO_CATEGORIES = ['All', 'crops', 'soil', 'pests', 'irrigation', 'climate', 'post-harvest'];

const KnowledgeScreen = () => {
  const { language } = useApp();
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [articleLoading, setArticleLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [articlesData, catsData] = await Promise.all([getArticles(), getCategories()]);
      setArticles(articlesData.length > 0 ? articlesData : DEMO_ARTICLES);
      setCategories(['All', ...(catsData.length > 0 ? catsData : DEMO_CATEGORIES.slice(1))]);
    } catch (err) {
      setArticles(DEMO_ARTICLES);
      setCategories(DEMO_CATEGORIES);
    } finally {
      setLoading(false);
    }
  };

  const openArticle = async (article) => {
    setArticleLoading(true);
    setSelectedArticle(article);
    try {
      const full = await getArticleById(article.id);
      setSelectedArticle(full);
    } catch (err) {
      // Use partial data
    } finally {
      setArticleLoading(false);
    }
  };

  const filteredArticles = selectedCategory === 'All'
    ? articles
    : articles.filter(a => a.category === selectedCategory);

  const getCategoryEmoji = (cat) => {
    const map = { crops: '🌾', soil: '🪴', pests: '🐛', irrigation: '💧', climate: '🌤️', 'post-harvest': '📦' };
    return map[cat] || '📄';
  };

  const renderArticle = ({ item }) => (
    <TouchableOpacity style={styles.articleCard} onPress={() => openArticle(item)} activeOpacity={0.7}>
      {item.image_url && (
        <Image source={{ uri: item.image_url }} style={styles.articleImage} />
      )}
      <View style={styles.articleContent}>
        <View style={styles.articleMeta}>
          <Text style={styles.articleCategory}>{getCategoryEmoji(item.category)} {item.category}</Text>
          <Text style={styles.articleViews}>👁 {item.views || 0} {t('views', language)}</Text>
        </View>
        <Text style={styles.articleTitle} numberOfLines={2}>{item.title}</Text>
        {item.crop_types && item.crop_types.length > 0 && (
          <View style={styles.cropTags}>
            {item.crop_types.slice(0, 3).map((crop, i) => (
              <View key={i} style={styles.cropTag}>
                <Text style={styles.cropTagText}>{crop}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2c5926" />
        <Text style={styles.loadingText}>{t('loading_articles', language)}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📚 {t('knowledge_base', language)}</Text>
        <Text style={styles.headerSubtitle}>
          {t('articles_available', language, filteredArticles.length)}
        </Text>
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll} contentContainerStyle={styles.categoryContent}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[styles.categoryChipText, selectedCategory === cat && styles.categoryChipTextActive]}>
              {cat === 'All' ? `📋 ${t('all', language)}` : `${getCategoryEmoji(cat)} ${cat}`}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Articles List */}
      <FlatList
        data={filteredArticles}
        keyExtractor={(item) => item.id}
        renderItem={renderArticle}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Article Detail Modal */}
      <Modal visible={!!selectedArticle} animationType="slide" onRequestClose={() => setSelectedArticle(null)}>
        <ScrollView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setSelectedArticle(null)} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>← {t('back', language)}</Text>
            </TouchableOpacity>
          </View>

          {selectedArticle?.image_url && (
            <Image source={{ uri: selectedArticle.image_url }} style={styles.modalImage} />
          )}

          <View style={styles.modalContent}>
            <View style={styles.modalMeta}>
              <Text style={styles.modalCategory}>
                {getCategoryEmoji(selectedArticle?.category)} {selectedArticle?.category}
              </Text>
              <Text style={styles.modalViews}>👁 {selectedArticle?.views || 0} {t('views', language)}</Text>
            </View>

            <Text style={styles.modalTitle}>{selectedArticle?.title}</Text>

            {articleLoading ? (
              <ActivityIndicator color="#2c5926" style={{ marginTop: 24 }} />
            ) : (
              <Text style={styles.modalBody}>{selectedArticle?.content || 'Full article content loading...'}</Text>
            )}
          </View>

          <View style={{ height: 48 }} />
        </ScrollView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f6'
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#6B7280'
  },
  header: {
    backgroundColor: '#2c5926',
    paddingTop: 16,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E8F5E9',
    marginTop: 4
  },
  categoryScroll: {
    maxHeight: 50,
    marginTop: 12
  },
  categoryContent: {
    paddingHorizontal: 16,
    paddingBottom: 8
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8
  },
  categoryChipActive: {
    backgroundColor: '#2c5926',
    borderColor: '#2c5926'
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    textTransform: 'capitalize'
  },
  categoryChipTextActive: {
    color: '#FFFFFF'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24
  },
  articleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2
  },
  articleImage: {
    width: '100%',
    height: 140
  },
  articleContent: {
    padding: 14
  },
  articleMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  articleCategory: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2c5926',
    textTransform: 'capitalize'
  },
  articleViews: {
    fontSize: 12,
    color: '#9CA3AF'
  },
  articleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 22
  },
  cropTags: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 6
  },
  cropTag: {
    backgroundColor: '#E8F5E9',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3
  },
  cropTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2c5926',
    textTransform: 'capitalize'
  },
  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  modalHeader: {
    padding: 16,
    paddingTop: 48
  },
  closeButton: {
    alignSelf: 'flex-start'
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c5926'
  },
  modalImage: {
    width: '100%',
    height: 200
  },
  modalContent: {
    padding: 20
  },
  modalMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  modalCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c5926',
    textTransform: 'capitalize'
  },
  modalViews: {
    fontSize: 13,
    color: '#9CA3AF'
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 32,
    marginBottom: 16
  },
  modalBody: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 26
  }
});

export default KnowledgeScreen;
