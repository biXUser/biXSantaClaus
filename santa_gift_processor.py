#!/usr/bin/env python3
"""
Santa's Gift Processor
Processes the children's gift list and assigns coal to naughty children.
"""

import csv
import sys
from typing import Dict, List


# Coal properties
COAL_WEIGHT_KG = 0.2  # 200g = 0.2 kg
COAL_VOLUME_L = 1.0   # 0.001 m³ = 1 liter
COAL_ITEM_NAME = "Kohle (Coal)"


class GiftProcessor:
    """Processes children's gifts based on their behavior."""

    def __init__(self, csv_file_path: str):
        self.csv_file_path = csv_file_path
        self.children: List[Dict] = []
        self.stats = {
            'total': 0,
            'nice_children': 0,
            'naughty_children': 0,
            'coal_given': 0
        }

    def load_children(self):
        """Load children data from CSV file."""
        print(f"Loading children data from {self.csv_file_path}...")

        with open(self.csv_file_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                self.children.append(row)
                self.stats['total'] += 1

        print(f"Loaded {self.stats['total']} children")

    def process_gifts(self):
        """Process gifts for all children, giving coal to naughty ones."""
        print("\nProcessing gifts...")

        for child in self.children:
            nice = int(child['nice'])

            if nice == 0:
                # Naughty child gets coal instead of their wishlist item
                child['original_wishlist_item'] = child['wishlist_item']
                child['original_gift_weight_kg'] = child['gift_weight_kg']
                child['original_gift_volume_l'] = child['gift_volume_l']

                child['wishlist_item'] = COAL_ITEM_NAME
                child['gift_weight_kg'] = str(COAL_WEIGHT_KG)
                child['gift_volume_l'] = str(COAL_VOLUME_L)

                self.stats['naughty_children'] += 1
                self.stats['coal_given'] += 1
            else:
                # Nice child gets their wishlist item
                self.stats['nice_children'] += 1

        print("Gift processing complete!")

    def print_statistics(self):
        """Print statistics about gift distribution."""
        print("\n" + "=" * 60)
        print("GIFT DISTRIBUTION STATISTICS")
        print("=" * 60)
        print(f"Total children: {self.stats['total']}")
        print(f"Nice children (getting wishlist items): {self.stats['nice_children']}")
        print(f"Naughty children (getting coal): {self.stats['naughty_children']}")
        print(f"Coal pieces distributed: {self.stats['coal_given']}")
        print(f"Coal total weight: {self.stats['coal_given'] * COAL_WEIGHT_KG:.2f} kg")
        print(f"Coal total volume: {self.stats['coal_given'] * COAL_VOLUME_L:.2f} L")
        print("=" * 60)

    def show_examples(self, count: int = 5):
        """Show example children who received coal."""
        print(f"\nExample of {count} naughty children receiving coal:")
        print("-" * 100)

        naughty_count = 0
        for child in self.children:
            if child['wishlist_item'] == COAL_ITEM_NAME and naughty_count < count:
                print(f"Child #{child['child_id']}: {child['name']}")
                print(f"  Location: {child['city']}, {child['country']}")
                print(f"  Wanted: {child.get('original_wishlist_item', 'N/A')}")
                print(f"  Receiving: {child['wishlist_item']} ({child['gift_weight_kg']} kg, {child['gift_volume_l']} L)")
                print()
                naughty_count += 1

        print("-" * 100)

    def save_processed_data(self, output_file: str):
        """Save processed data to a new CSV file."""
        print(f"\nSaving processed data to {output_file}...")

        # Define original fieldnames plus new fields for tracking
        fieldnames = ['child_id', 'name', 'address_line', 'city', 'country',
                     'latitude', 'longitude', 'timezone', 'wishlist_item',
                     'gift_weight_kg', 'gift_volume_l', 'nice',
                     'delivery_window_start_local', 'delivery_window_end_local',
                     'original_wishlist_item', 'original_gift_weight_kg',
                     'original_gift_volume_l']

        with open(output_file, 'w', encoding='utf-8', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction='ignore')
            writer.writeheader()

            # Write each child, filling in empty values for nice children
            for child in self.children:
                if 'original_wishlist_item' not in child:
                    child['original_wishlist_item'] = ''
                    child['original_gift_weight_kg'] = ''
                    child['original_gift_volume_l'] = ''
                writer.writerow(child)

        print(f"Processed data saved!")


def main():
    """Main function to run the gift processor."""
    csv_file = 'santa_children_dataset_50k.csv'
    output_file = 'santa_children_processed.csv'

    print("=" * 60)
    print("SANTA'S GIFT PROCESSOR")
    print("Coal Distribution System for Naughty Children")
    print("=" * 60)
    print(f"\nCoal Properties:")
    print(f"  - Weight: {COAL_WEIGHT_KG} kg ({COAL_WEIGHT_KG * 1000} g)")
    print(f"  - Volume: {COAL_VOLUME_L} L ({COAL_VOLUME_L / 1000} m³)")
    print()

    processor = GiftProcessor(csv_file)

    try:
        processor.load_children()
        processor.process_gifts()
        processor.print_statistics()
        processor.show_examples(10)
        processor.save_processed_data(output_file)

        print("\n✓ Processing complete!")
        print(f"✓ Original data: {csv_file}")
        print(f"✓ Processed data: {output_file}")

    except FileNotFoundError:
        print(f"Error: Could not find {csv_file}")
        sys.exit(1)
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
