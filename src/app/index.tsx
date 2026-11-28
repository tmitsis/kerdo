import { Text, View } from 'react-native';

export default function Home() {
  return (
    <View style={{ flex: 1, backgroundColor: '#121110', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#FFFFFF', fontSize: 40, fontWeight: '800' }}>Kerdo</Text>
      <Text style={{ color: '#A8A29E', fontSize: 16, marginTop: 8 }}>Know your profit on every job</Text>
    </View>
  );
}