import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList, SafeAreaView } from 'react-native';
import { ChevronDown, X } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../theme';

interface Option {
  id: string;
  name: string;
}

interface SelectProps {
  label: string;
  value: string;
  placeholder: string;
  options: Option[];
  onSelect: (option: Option) => void;
  disabled?: boolean;
}

export const Select: React.FC<SelectProps> = ({ label, value, placeholder, options, onSelect, disabled }) => {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedOption = options.find((o) => o.name === value);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.selector, disabled && styles.disabled]}
        onPress={() => !disabled && setModalVisible(true)}
      >
        <Text style={[styles.value, !value && styles.placeholder]}>
          {value || placeholder}
        </Text>
        <ChevronDown color={Colors.textSecondary} size={20} />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={false}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{label} Seçin</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
              <X color={Colors.text} size={24} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={options}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.optionItem}
                onPress={() => {
                  onSelect(item);
                  setModalVisible(false);
                }}
              >
                <Text style={[styles.optionText, value === item.name && styles.selectedOptionText]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.m,
  },
  label: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginLeft: 4,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: Spacing.m,
    height: 56,
  },
  disabled: {
    backgroundColor: Colors.surface,
    opacity: 0.7,
  },
  value: {
    ...Typography.body,
    color: Colors.text,
  },
  placeholder: {
    color: Colors.textSecondary,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.l,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    ...Typography.h3,
  },
  closeButton: {
    padding: Spacing.s,
  },
  optionItem: {
    padding: Spacing.l,
    backgroundColor: Colors.white,
  },
  optionText: {
    ...Typography.body,
  },
  selectedOptionText: {
    color: Colors.primary,
    fontFamily: 'Outfit-Bold',
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
