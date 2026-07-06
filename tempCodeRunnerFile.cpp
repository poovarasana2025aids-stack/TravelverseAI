#include<iostream>
#include<vector>
#include<algorithm>
using namespace std;
int main(){
    array<int,3>arr={10,20,30};
    cout<<"Size: "<<arr.size()<<endl;
     for(int x:arr){
         cout<< x <<" ";
     }
     return 0;
}